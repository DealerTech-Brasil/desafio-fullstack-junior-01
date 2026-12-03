import { test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import type { AddressInfo } from 'node:net';
import { createServer } from 'node:http';
import { createMockServer } from '../server/mock-app.ts';
import { CrmError, sendLeadToCrm } from '../server/crm-client.ts';

const lead = { id: 'demo-lead', name: 'Exemplo', phone: '84999990000', vehicle_interest: 'SUV', mock_scenario: 'fail_once' as const };

test('cliente HTTP reconhece falha e confirma o segundo envio', async (t) => {
  const server = createMockServer();
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => server.close());
  const baseUrl = 'http://127.0.0.1:' + (server.address() as AddressInfo).port;
  await assert.rejects(sendLeadToCrm(lead, 1, baseUrl), (error) => error instanceof CrmError && error.code === 'CRM_TEMPORARY');
  const result = await sendLeadToCrm(lead, 2, baseUrl);
  assert.equal(result.success, true);
  assert.match(result.external_id, /^crm_/);
});

test('resposta HTTP 200 sem external_id não é confirmação válida', async (t) => {
  const server = createServer((_req, res) => {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: true }));
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => server.close());
  const baseUrl = 'http://127.0.0.1:' + (server.address() as AddressInfo).port;
  await assert.rejects(sendLeadToCrm(lead, 1, baseUrl), (error) => error instanceof CrmError && error.code === 'CRM_INVALID_RESPONSE');
});
