import { createHash } from 'node:crypto';
import type { MockCrmInput, MockCrmSuccess } from '../shared/contracts.ts';

type MockResult = {
  status: number;
  body: MockCrmSuccess | { error: { code: string; message: string } };
};

// Serviço de teste fornecido. Não é parte da solução exigida do candidato.
// Toda falha simulada acontece ANTES de qualquer efeito externo.
export function evaluateMockRequest(input: MockCrmInput, idempotencyKey: string): MockResult {
  if (input.scenario === 'always_fail') {
    return { status: 503, body: { error: { code: 'CRM_UNAVAILABLE', message: 'Falha persistente simulada. Nenhum cadastro externo realizado.' } } };
  }
  if (input.scenario === 'fail_once' && input.attempt_number === 1) {
    return { status: 503, body: { error: { code: 'CRM_TEMPORARY', message: 'Primeira tentativa falhou antes do cadastro. Tente novamente.' } } };
  }
  // O identificador é determinístico: repetir a mesma operação não cria outro id.
  const hash = createHash('sha256').update(idempotencyKey).digest('hex').slice(0, 16);
  return { status: 200, body: { success: true, external_id: 'crm_' + hash } };
}

export function isMockInput(value: unknown): value is MockCrmInput {
  if (!value || typeof value !== 'object') return false;
  const input = value as Partial<MockCrmInput>;
  const lead = input.lead;
  return Boolean(
    lead && typeof lead.id === 'string' && lead.id.length > 0 &&
    typeof lead.name === 'string' && typeof lead.phone === 'string' &&
    typeof lead.vehicle_interest === 'string' &&
    ['success', 'fail_once', 'always_fail'].includes(input.scenario ?? '') &&
    Number.isInteger(input.attempt_number) && (input.attempt_number ?? 0) > 0
  );
}
