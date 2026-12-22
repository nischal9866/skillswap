import app from './app.js';
import { env, validateEnv } from './config/env.js';
import { connectDB, disconnectDB } from './config/db.js';
import { seedCanonicalSkills } from './utils/seedSkills.js';

async function startServer() {
  try {
    validateEnv();
    await connectDB(env.mongodbUri);
    await seedCanonicalSkills();
    console.log('Connected to MongoDB and ensured canonical skills catalogue.');

    const server = app.listen(env.port, () => {
      console.log(`SkillSwap server listening on http://localhost:${env.port}`);
    });

    const shutdown = async (signal) => {
      console.log(`Received ${signal}. Closing server gracefully...`);
      server.close(async () => {
        await disconnectDB();
        process.exit(0);
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (error) {
    console.error('Failed to start SkillSwap server:', error.message);
    process.exit(1);
  }
}

startServer();
