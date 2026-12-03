import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluateMockRequest } from '../server/mock-crm.ts';
import type { MockCrmInput } from '../shared/contracts.ts';

const input: MockCrmInput = {
  lead: { id: 'demo-lead', name: 'Cliente fictício', phone: '84999990000', vehicle_interest: 'SUV' },
  scenario: 'success',
  attempt_number: 1,
};

test('a mesma operação preserva o identificador externo', () => {
  const first = evaluateMockRequest(input, 'lead:demo-lead');
  const repeated = evaluateMockRequest({ ...input, attempt_number: 2 }, 'lead:demo-lead');
  assert.equal(first.status, 200);
  assert.deepEqual(first.body, repeated.body);
});

test('fail_once falha antes do efeito e funciona na segunda tentativa', () => {
  const first = evaluateMockRequest({ ...input, scenario: 'fail_once' }, 'lead:demo-lead');
  const second = evaluateMockRequest({ ...input, scenario: 'fail_once', attempt_number: 2 }, 'lead:demo-lead');
  assert.equal(first.status, 503);
  assert.equal(second.status, 200);
  assert.equal('external_id' in first.body, false);
  assert.equal('external_id' in second.body, true);
});

test('always_fail continua com falha nas tentativas seguintes', () => {
  for (const attempt_number of [1, 2, 3]) {
    const response = evaluateMockRequest({ ...input, scenario: 'always_fail', attempt_number }, 'lead:demo-lead');
    assert.equal(response.status, 503);
    assert.equal('external_id' in response.body, false);
  }
});
