import { getSession } from 'lib/auth';

// The home page is the catalog; admins land on their book list.
export default function Home() {
  return null;
}

export const getServerSideProps = async ({ req, res }) => {
  const session = await getSession(req, res);
  const destination = session?.user?.role === 'admin' ? '/admin/books' : '/catalogo';
  return { redirect: { destination, permanent: false } };
};
