import { createServer } from 'node:http';
import { handleError, HttpError, readJson, sendJson } from './http.ts';
import { evaluateMockRequest, isMockInput } from './mock-crm.ts';

export function createMockServer() {
  return createServer(async (req, res) => {
    try {
      if (req.method === 'GET' && req.url === '/health') {
        sendJson(res, 200, { status: 'ok', service: 'mock-crm' }); return;
      }
      if (req.method !== 'POST' || req.url !== '/leads') {
        throw new HttpError(404, 'NOT_FOUND', 'Rota não encontrada.');
      }
      const input = await readJson(req);
      if (!isMockInput(input)) throw new HttpError(422, 'INVALID_MOCK_INPUT', 'Contrato do simulador inválido.');
      const key = req.headers['idempotency-key'];
      if (typeof key !== 'string' || key !== 'lead:' + input.lead.id) {
        throw new HttpError(422, 'INVALID_OPERATION_KEY', 'Use a chave estável lead:<id do lead>.');
      }
      const result = evaluateMockRequest(input, key);
      sendJson(res, result.status, result.body);
    } catch (error) { handleError(res, error); }
  });
}
