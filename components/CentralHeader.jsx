import { Header } from 'semantic-ui-react';

export default function CentralHeader({ header, subheader }) {
  return (
    <Header as='h1' textAlign='center' className='page-title'>
      {header}
      {subheader && <Header.Subheader>{subheader}</Header.Subheader>}
    </Header>
  );
}
