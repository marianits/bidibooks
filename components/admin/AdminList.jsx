import { Button, Header, Loader, Message, Segment, Table } from 'semantic-ui-react';

// Page header with a "Nuevo" action, plus a table with loading, error and
// empty states. `columns` are header labels; `renderRow` returns cells.
export default function AdminList({ title, newButton, query, columns, renderRow, emptyText }) {
  const { isLoading, isError, data = [], refetch } = query;

  return (
    <>
      <div className='admin-header'>
        <Header as='h2'>{title}</Header>
        {newButton}
      </div>

      {isLoading && <Loader active inline='centered' />}

      {isError && (
        <Message negative>
          <Message.Header>No se pudo cargar la lista</Message.Header>
          <Button size='small' basic onClick={() => refetch()} style={{ marginTop: '0.5rem' }}>Reintentar</Button>
        </Message>
      )}

      {!isLoading && !isError && data.length === 0 && (
        <Segment placeholder textAlign='center'>{emptyText}</Segment>
      )}

      {data.length > 0 && (
        <Table padded color='violet' unstackable>
          <Table.Header>
            <Table.Row>
              {columns.map((column) => <Table.HeaderCell key={column}>{column}</Table.HeaderCell>)}
              <Table.HeaderCell collapsing />
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {data.map((item) => <Table.Row key={item._id}>{renderRow(item)}</Table.Row>)}
          </Table.Body>
        </Table>
      )}
    </>
  );
}
