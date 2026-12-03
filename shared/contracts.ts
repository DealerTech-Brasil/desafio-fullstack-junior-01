export type SalesStatus = 'novo' | 'em_atendimento' | 'finalizado';
export type IntegrationStatus = 'pendente' | 'integrado' | 'falhou';
export type MockScenario = 'success' | 'fail_once' | 'always_fail';

export interface Seller {
  id: string;
  name: string;
}

export interface Lead {
  id: string;
  name: string;
  phone: string;
  vehicle_interest: string;
  sales_status: SalesStatus;
  seller_id: string | null;
  integration_status: IntegrationStatus;
  external_id: string | null;
  mock_scenario: MockScenario;
  created_at: string;
  updated_at: string;
}

export interface CreateLeadInput {
  name: string;
  phone: string;
  vehicle_interest: string;
  seller_id?: string | null;
}

export interface UpdateLeadInput {
  sales_status?: SalesStatus;
  seller_id?: string | null;
}

export interface IntegrationAttempt {
  id: number;
  lead_id: string;
  attempt_number: number;
  outcome: 'integrado' | 'falhou';
  external_id: string | null;
  error_code: string | null;
  error_message: string | null;
  created_at: string;
}

export interface MockCrmInput {
  lead: Pick<Lead, 'id' | 'name' | 'phone' | 'vehicle_interest'>;
  scenario: MockScenario;
  attempt_number: number;
}

export interface MockCrmSuccess {
  success: true;
  external_id: string;
}

export interface ApiErrorBody {
  error: { code: string; message: string };
}
