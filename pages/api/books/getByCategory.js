import { getBooksByCategory } from 'lib/data';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Método no permitido' });
  }
  try {
    return res.status(200).json(await getBooksByCategory());
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'No se pudo cargar el catálogo' });
  }
}
