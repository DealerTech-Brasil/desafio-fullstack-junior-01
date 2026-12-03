import { spawn } from 'node:child_process';
import { resolve } from 'node:path';

const processes = [
  ['API', ['--watch', 'server/index.ts']],
  ['CRM simulado', ['--watch', 'server/mock-server.ts']],
  ['Frontend', [resolve('node_modules/vite/bin/vite.js'), '--host', '127.0.0.1']],
];
let stopping = false;
const children = processes.map(([name, args]) => {
  const child = spawn(process.execPath, args, { stdio: 'inherit', env: process.env });
  child.on('error', (error) => { console.error(name + ': ' + error.message); stop(1); });
  child.on('exit', (code) => { if (!stopping) stop(code ?? 1); });
  return child;
});

function stop(code = 0) {
  if (stopping) return;
  stopping = true;
  for (const child of children) child.kill('SIGTERM');
  setTimeout(() => process.exit(code), 700).unref();
}
process.once('SIGINT', () => stop());
process.once('SIGTERM', () => stop());
