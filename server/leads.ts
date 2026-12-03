import type { IncomingMessage, ServerResponse } from 'node:http';
import { notImplemented } from './http.ts';

// TODO CANDIDATO: implemente as rotas abaixo.
// Use pool de ./db.ts, readJson/sendJson/HttpError de ./http.ts,
// os contratos em ../shared/contracts.ts e o cliente de ./crm-client.ts.
// O schema e os cenários já estão prontos em db/.

export async function listLeads(_req: IncomingMessage, _res: ServerResponse, _url: URL): Promise<void> {
  notImplemented('listar leads e filtrar por sales_status');
}

export async function createLead(_req: IncomingMessage, _res: ServerResponse): Promise<void> {
  notImplemented('validar e cadastrar um lead no PostgreSQL');
}

export async function updateLead(_req: IncomingMessage, _res: ServerResponse, _id: string): Promise<void> {
  notImplemented('alterar sales_status e/ou seller_id');
}

export async function integrateLead(_req: IncomingMessage, _res: ServerResponse, _id: string): Promise<void> {
  notImplemented('integrar um lead, registrar tentativa e persistir o resultado');
}

export async function listAttempts(_req: IncomingMessage, _res: ServerResponse, _id: string): Promise<void> {
  notImplemented('retornar histórico de tentativas do lead');
}
