import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import { seedFilms } from './utils/seedFilms.js';
import app from './app.js';

async function start() {
  await connectDB();
  await seedFilms();
  app.listen(env.port, () => {
    console.log(`CineVault API listening on http://localhost:${env.port}`);
  });
}

start().catch((err) => {
  console.error('Failed to start the server:', err.message);
  process.exit(1);
});
