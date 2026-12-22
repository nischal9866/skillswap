import mongoose from 'mongoose';

let isConnected = false;

export async function connectDB(uri) {
  if (!uri) {
    throw new Error('MONGODB_URI is not configured. Please set it in server/.env.');
  }
  if (isConnected && mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  mongoose.set('strictQuery', true);

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    isConnected = true;
    return conn.connection;
  } catch (error) {
    isConnected = false;
    throw new Error(`MongoDB connection failed: ${error.message}`);
  }
}

export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    isConnected = false;
  }
}

export function getDbStatus() {
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  return states[mongoose.connection.readyState] || 'unknown';
}
