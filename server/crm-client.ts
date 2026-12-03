import type { Lead, MockCrmSuccess } from '../shared/contracts.ts';
import { config } from './config.ts';

export class CrmError extends Error {
  code: string;
  constructor(code: string, message: string) {
    super(message);
    this.code = code;
  }
}

// Cliente HTTP já fornecido. O candidato persiste o número da tentativa,
// chama esta função e grava o resultado/histórico em sua regra de negócio.
export async function sendLeadToCrm(
  lead: Pick<Lead, 'id' | 'name' | 'phone' | 'vehicle_interest' | 'mock_scenario'>,
  attemptNumber: number,
  baseUrl = config.mockCrmUrl,
): Promise<MockCrmSuccess> {
  let response: Response;
  try {
    response = await fetch(baseUrl + '/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': 'lead:' + lead.id },
      body: JSON.stringify({
        lead: { id: lead.id, name: lead.name, phone: lead.phone, vehicle_interest: lead.vehicle_interest },
        scenario: lead.mock_scenario,
        attempt_number: attemptNumber,
      }),
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    throw new CrmError('CRM_CONNECTION_ERROR', 'Não foi possível obter confirmação do CRM simulado.');
  }

  let result: unknown;
  try { result = await response.json(); }
  catch { throw new CrmError('CRM_INVALID_RESPONSE', 'O CRM devolveu uma resposta inválida.'); }

  const body = result as { success?: unknown; external_id?: unknown; error?: { code?: string; message?: string } } | null;
  if (!response.ok) {
    throw new CrmError(body?.error?.code ?? 'CRM_ERROR', body?.error?.message ?? 'O CRM recusou o envio.');
  }
  if (body?.success !== true || typeof body.external_id !== 'string' || body.external_id.trim() === '') {
    throw new CrmError('CRM_INVALID_RESPONSE', 'Confirmação do CRM sem identificador externo válido.');
  }
  return { success: true, external_id: body.external_id };
}
