import { dbConnect } from 'utils/mongoose';
import Book from 'models/Book';


export default async function handler(req, res) {
  await dbConnect();
  const { selector = '' } = req.query;
  const testSelector = { nombre: { $regex: new RegExp(selector), $options: 'i' } };
  const books = await Book.find(testSelector);
  res.status(200).json(books);
};
