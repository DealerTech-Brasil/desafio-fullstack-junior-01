import { readFile } from 'node:fs/promises';
import pg from 'pg';

const url = process.env.DATABASE_URL ??
  'postgres://dealertech:dealertech_local@127.0.0.1:54329/dealertech_challenge';
const client = new pg.Client({ connectionString: url, connectionTimeoutMillis: 3000 });

try {
  await client.connect();
  for (const filename of ['001_schema.sql', '002_seed.sql']) {
    const source = await readFile(new URL('../db/' + filename, import.meta.url), 'utf-8');
    await client.query(source);
    console.log('Aplicado: ' + filename);
  }
  console.log('Banco pronto. Seeds existentes foram preservados.');
} catch (error) {
  console.error('Não foi possível preparar o banco:', error.message);
  console.error('Confirme Docker ativo, npm run db:up e DATABASE_URL local.');
  process.exitCode = 1;
} finally {
  await client.end();
}
