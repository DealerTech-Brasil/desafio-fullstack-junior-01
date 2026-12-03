import pg from 'pg';
import { config } from './config.ts';

export const pool = new pg.Pool({
  connectionString: config.databaseUrl,
  max: 5,
  connectionTimeoutMillis: 3000,
});

pool.on('error', (error) => {
  console.error('Falha em conexão ociosa do banco:', error.message);
});
