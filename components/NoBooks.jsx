import Link from 'next/link';
import { Button, Header, Icon, Segment } from 'semantic-ui-react';

export default function NoBooks() {
  return (
    <Segment placeholder textAlign='center' basic>
      <Header icon>
        <Icon name='book' />
        Todavía no tienes libros
        <Header.Subheader>Los libros que compres aparecerán aquí, listos para leer.</Header.Subheader>
      </Header>
      <Link href='/catalogo'>
        <Button className='btn-accent'>Explorar el catálogo</Button>
      </Link>
    </Segment>
  );
}
