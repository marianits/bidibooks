export default function AdminHome() {
  return null;
}

export const getServerSideProps = async () => ({
  redirect: { destination: '/admin/books', permanent: false }
});
