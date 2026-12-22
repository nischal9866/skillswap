import { env, validateEnv } from '../config/env.js';
import { connectDB, disconnectDB } from '../config/db.js';
import { seedCanonicalSkills } from './seedSkills.js';

async function run() {
  try {
    validateEnv();
    await connectDB(env.mongodbUri);
    await seedCanonicalSkills();
    console.log('Canonical skills seeded successfully.');
  } finally {
    await disconnectDB();
  }
}

run().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
