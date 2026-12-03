import { createApiServer } from './app.ts';
import { config } from './config.ts';
import { pool } from './db.ts';

const server = createApiServer();
server.listen(config.apiPort, config.host, () => {
  console.log('API: http://' + config.host + ':' + config.apiPort);
});

async function shutdown() {
  server.close();
  await pool.end();
}
process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);
