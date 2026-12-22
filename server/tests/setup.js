import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { seedCanonicalSkills } from '../src/utils/seedSkills.js';

let mongod;

export async function setupTestDatabase() {
  process.env.NODE_ENV = 'test';
  process.env.JWT_ACCESS_SECRET = 'test-jwt-secret-skillswap-1234567890';
  process.env.CLIENT_ORIGIN = 'http://localhost:5173';

  mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();
  await mongoose.connect(uri);
  await seedCanonicalSkills();
}

export async function clearTestDatabase() {
  const collections = mongoose.connection.collections;
  for (const key of Object.keys(collections)) {
    if (key === 'skills') continue;
    await collections[key].deleteMany({});
  }
}

export async function teardownTestDatabase() {
  await mongoose.disconnect();
  if (mongod) {
    await mongod.stop();
  }
}
