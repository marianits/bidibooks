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
  Message,
  TextArea
} from 'semantic-ui-react';
import { getAuthors, getCategories } from 'lib/data';

export default function NewBook({ autores, generos }) {

  const router = useRouter();

  const [authors, setAutores] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [file, setFile] = useState();
  const [image, setImage] = useState('');
  const [imageFile, setImageFile] = useState('');
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [error, setError] = useState('');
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
    setError('');
    if (!nombre.trim()) return setError('El título es obligatorio.');
    if (!file) return setError('Selecciona el archivo ePub del libro.');

    const formData = new FormData();
    const selectedAuthors = autores
      .filter((option) => authors.includes(option.value))
      .map((option) => ({ id: option.value, name: option.name }));
    formData.append('autores', JSON.stringify(selectedAuthors));
    formData.append('categorias', JSON.stringify(categorias));
    formData.append('file', file);
    if (imageFile) formData.append('imageFile', imageFile);
    formData.append('nombre', nombre);
    formData.append('descripcion', descripcion);

    setLoading(true);
    try {
      const res = await fetch('/api/books', {
        method: 'POST',
        body: formData
      });
      if (!res.ok) {
        const { error: message } = await res.json().catch(() => ({}));
        throw new Error(message || 'No se pudo subir el libro.');
      }
      await router.push({ pathname: '/admin/books' });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Grid stackable columns={2} style={{ alignItems: 'flex-start' }}>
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

      <Grid.Column width={12}>
        <Header
          as='h2'
          content='Detalles del libro'
        />
        <Divider />
        <Form size='large' style={{padding: '0 20px'}} loading={loading} error={Boolean(error)}>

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
              options={generos}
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

          <p>Precio: <strong>75,99 Bs</strong> (igual para todos los libros por ahora)</p>

          <Divider />
          
          <Form.Group inline>
            <label>Archivo</label>
            <input
              type="file"
              id="file"
              name="file"
              accept=".epub,application/epub+zip"
              onChange={handleFileChange}
            />
          </Form.Group>

          <Divider />

          {error && <Message error content={error} />}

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
    value: autor._id,
    name: `${autor.nombre} ${autor.apellidos}`
  }));
  const generos = (await getCategories()).map(({ _id, nombre }) => ({ key: _id, text: nombre, value: nombre }));
  return { props: { autores, generos } };
};
