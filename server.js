import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createDatabase } from './src/db.js';
import { seedIfEmpty } from './src/seed.js';
import { createServer } from './src/server.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT || 3456);
const dbPath = process.env.TRH_DB_PATH || path.join(__dirname, 'data', 'trh.db');
const publicDir = path.join(__dirname, 'public');

const db = createDatabase(dbPath);
seedIfEmpty(db);

const server = createServer({ db, publicDir });

server.listen(port, '127.0.0.1', () => {
  console.log(`TRH Client Calendar Portal:   http://127.0.0.1:${port}`);
  console.log(`Agency Operations Console:    http://127.0.0.1:${port}/admin`);
});

function shutdown() {
  server.close(() => {
    db.close();
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
