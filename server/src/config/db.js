import mongoose from 'mongoose';

/**
 * Establishes a MongoDB connection using MONGO_URI.
 * Exits the process early if the URI is missing or initial connection fails
 * so the API never runs silently without a database.
 */
export async function connectDB() {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error('MONGO_URI is not defined. Copy server/.env.example to server/.env and set it.');
  }

  // Reject query keys not defined in schemas to prevent unexpected filter behavior
  mongoose.set('strictQuery', true);

  mongoose.connection.on('disconnected', () => {
    console.warn('[db] MongoDB disconnected');
  });

  mongoose.connection.on('error', (err) => {
    console.error('[db] MongoDB connection error:', err.message);
  });

  const conn = await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 5000,
  });

  console.log(`[db] Connected to MongoDB: ${conn.connection.host}/${conn.connection.name}`);
  return conn;
}

export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
    console.log('[db] MongoDB connection closed');
  }
}
