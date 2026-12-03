import { createMockServer } from './mock-app.ts';
import { config } from './config.ts';

const server = createMockServer();
server.listen(config.mockPort, config.host, () => {
  console.log('CRM simulado: http://' + config.host + ':' + config.mockPort);
});
process.once('SIGINT', () => server.close());
process.once('SIGTERM', () => server.close());
