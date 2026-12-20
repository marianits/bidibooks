import { useState } from 'react';
import { useRouter } from "next/router";
import CoverUpload from 'components/CoverUpload';
import { 
  Button,
  Divider,
  Dropdown,
  Grid,
  Header,
  Form,
  TextArea 
} from 'semantic-ui-react';
import { getAuthors } from 'lib/data';

const categoriass = [
  {
    key: 'Drama',
    text: 'Drama',
    value: 'Drama',
  }, {
    key: 'Acción',
    text: 'Acción',
    value: 'Acción',
  }, {
    key: 'Fantasía',
    text: 'Fantasía',
    value: 'Fantasía',
  }, {
    key: 'Ciencia Ficción',
    text: 'Ciencia Ficción',
    value: 'Ciencia Ficción',
  }
]

export default function NewBook({ autores }) {

  const router = useRouter();

  const [authors, setAutores] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [file, setFile] = useState();
  const [image, setImage] = useState('');
  const [imageFile, setImageFile] = useState('');
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [precio, setPrecio] = useState('');
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e) => {
    const { name } = e.target;
    const file = e.target.files[0];
    if (name === 'file') {
      setFile(file);
    } else {
      setImageFile(file);
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        setImage(reader.result);
      };
    }
  };

  const handleArrayChange = (e, { value }) => {
    setCategorias(value);
  };

  const handleAuthorsChange = (e, { value }) => {
    setAutores(value)
  };

  const upload = async () => {
    const formData = new FormData();
    formData.append('autores', JSON.stringify(authors));
    formData.append('categorias', categorias);
    formData.append('file', file);
    formData.append('imageFile', imageFile);
    formData.append('nombre', nombre);
    formData.append('descripcion', descripcion);

    try {
      setLoading(true);
      await fetch('/api/books', {
        method: 'POST',
        body: formData
      });
      setLoading(false);
      await router.push({ pathname: '/admin/books' });

    } catch (err) {
      console.error(err);
    }
    
  };

  return (
    <Grid stackable columns={2} style={{alignItems: 'center', paddingTop: '100px'}}>
      <Grid.Column width={4}>
        <div style={{
          height: '304px',
          width: '195px',
          backgroundColor:'#eee',
          border:'1px solid #eee',
          margin:'0 auto',
          position: 'relative'}}
        >
          {image ? (
            <div
              style={{
                backgroundImage: `url(${image})`,
                width: '100%',
                height: '300px',
                backgroundSize: 'cover',
              }}
            />
          ): (
            <CoverUpload handleFileChange={handleFileChange}/>
          )}   

        </div>
      </Grid.Column>

      <Grid.Column width={11} style={{marginLeft: '4rem'}}>
        <Header
          as='h2'
          content='Detalles del libro'
        />
        <Divider />
        <Form size='large' style={{padding: '0 20px'}} loading={loading}>

          <Form.Field>
            <label>Nombre del libro</label>
            <input
              placeholder='Historia sin nombre'
              id='nombre'
              name="nombre"
              onChange={(e) => setNombre(e.target.value)} 
            />
          </Form.Field>

          <Form.Field
            id='form-textarea-control-opinion'
            control={TextArea}
            label='Descripción'
            placeholder='Descripción'
            onChange={(e) => setDescripcion(e.target.value)} 
          />

          <Form.Group inline>
            <label>Géneros</label>
            <Dropdown
              fluid multiple selection
              options={categoriass}
              placeholder='géneros'
              onChange={handleArrayChange}
            />
          </Form.Group>

          <Form.Group inline>
            <label>Autores</label>
            <Dropdown
              placeholder='Seleccione un autor'
              fluid multiple selection
              options={autores}
              onChange={handleAuthorsChange}
            />
          </Form.Group>

          <Form.Field inline>
            <label>Precio</label>
            <input
              placeholder='Ingrese el precio del libro'
              id='precio'
              name="precio"
              onChange={(e) => setPrecio(e.target.value)} 
            />
            <label style={{marginLeft:'1rem'}}>Bs.</label>
          </Form.Field>

          <Divider />
          
          <Form.Group inline>
            <label>Archivo</label>
            <input
              type="file"
              id="file"
              name="file"
              onChange={handleFileChange}
            />
          </Form.Group>

          <Divider />

          <Button
            type='submit'
            color='purple'
            size='large'
            onClick={upload}
          >
            Subir
          </Button>
        </Form>
      </Grid.Column>
    </Grid>
  );
}


export const getServerSideProps = async () => {
  const autores = (await getAuthors()).map(autor => ({
    text: `${autor.apellidos}, ${autor.nombre}`,
    key: autor._id,
    value: {
      id: autor._id,
      name: `${autor.nombre} ${autor.apellidos}`
    }
  }));
  return { props: { autores } };
};
