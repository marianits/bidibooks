import { Grid, Icon, List } from 'semantic-ui-react';
import InfoImage from 'components/InfoImage';
import InfoHeader from 'components/InfoHeader';
import { getAuthor } from 'lib/data';

const NETWORKS = {
  instagram: 'https://www.instagram.com/',
  facebook: 'https://www.facebook.com/',
  twitter: 'https://twitter.com/',
};

// Accepts either a username or a full profile URL.
const profileUrl = (network, value) =>
  /^https?:\/\//.test(value) ? value : `${NETWORKS[network]}${value.replace(/^@/, '')}`;

export default function AuthorPage({ author }) {
  const fullName = `${author.nombre} ${author.apellidos}`;
  const networks = Object.entries(author.redesSociales || {})
    .filter(([network, value]) => NETWORKS[network] && value);

  return (
    <Grid stackable columns={2}>
      <Grid.Column width={4}>
        <InfoImage imageURL={author.fotoPerfil} alt={fullName} />
      </Grid.Column>
      <Grid.Column width={12}>
        <InfoHeader header={fullName} />
        {author.biografia && <p className='long-text'>{author.biografia}</p>}
        {networks.length > 0 && (
          <List horizontal relaxed>
            {networks.map(([network, value]) => (
              <List.Item key={network} as='a' href={profileUrl(network, value)} target='_blank' rel='noopener noreferrer'>
                <Icon name={network} /> {network[0].toUpperCase() + network.slice(1)}
              </List.Item>
            ))}
          </List>
        )}
      </Grid.Column>
    </Grid>
  );
}

export const getServerSideProps = async ({ query }) => {
  const author = await getAuthor(query.id);
  if (!author) return { notFound: true };
  return { props: { author } };
};
