import mongoose from 'mongoose';

// Keep Mongoose 6's behaviour explicitly (and silence its deprecation warning).
mongoose.set('strictQuery', true);

// Reuse one connection across API calls. The cache lives on `global` so that
// hot reloading in development does not open a new connection on every edit.
const cached = global.mongooseConnection || (global.mongooseConnection = { promise: null });

export async function dbConnect() {
  if (!process.env.MONGODB_URL) {
    throw new Error('MONGODB_URL is not set. Copy .env.example to .env and fill it in.');
  }
  if (!cached.promise) {
    cached.promise = mongoose.connect(process.env.MONGODB_URL).catch((error) => {
      // Allow the next request to retry instead of caching the failure.
      cached.promise = null;
      throw error;
    });
  }
  return cached.promise;
}

// Converts Mongoose documents (ObjectIds, Dates) into plain JSON values that
// getServerSideProps can return as props.
export function toPlain(value) {
  return JSON.parse(JSON.stringify(value));
}
