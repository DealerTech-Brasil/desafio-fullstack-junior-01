import { createServer } from 'node:http';
import { pool } from './db.ts';
import { handleError, sendJson } from './http.ts';
import { createLead, integrateLead, listAttempts, listLeads, updateLead } from './leads.ts';

export function createApiServer() {
  return createServer(async (req, res) => {
    try {
      const url = new URL(req.url ?? '/', 'http://localhost');
      if (req.method === 'OPTIONS') {
        sendJson(res, 204, null);
        return;
      }
      if (req.method === 'GET' && url.pathname === '/api/health') {
        try {
          await pool.query('SELECT 1');
          sendJson(res, 200, { service: 'dealertech-api', status: 'ok', database: 'ok' });
        } catch {
          sendJson(res, 503, { service: 'dealertech-api', status: 'degraded', database: 'unavailable', message: 'Inicie o banco e execute npm run db:setup.' });
        }
        return;
      }
      if (req.method === 'GET' && url.pathname === '/api/sellers') {
        const { rows } = await pool.query('SELECT id, name FROM sellers ORDER BY name');
        sendJson(res, 200, { data: rows });
        return;
      }
      if (req.method === 'GET' && url.pathname === '/api/leads') {
        await listLeads(req, res, url); return;
      }
      if (req.method === 'POST' && url.pathname === '/api/leads') {
        await createLead(req, res); return;
      }
      const match = /^\/api\/leads\/([0-9a-f-]{36})(?:\/(integrate|attempts))?$/.exec(url.pathname);
      if (match) {
        const id = match[1]!;
        if (req.method === 'PATCH' && !match[2]) {
          await updateLead(req, res, id); return;
        }
        if (req.method === 'POST' && match[2] === 'integrate') {
          await integrateLead(req, res, id); return;
        }
        if (req.method === 'GET' && match[2] === 'attempts') {
          await listAttempts(req, res, id); return;
        }
      }
      sendJson(res, 404, { error: { code: 'NOT_FOUND', message: 'Rota não encontrada.' } });
    } catch (error) {
      handleError(res, error);
    }
  });
}
