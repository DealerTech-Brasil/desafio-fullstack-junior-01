BEGIN;

CREATE TABLE IF NOT EXISTS sellers (
  id text PRIMARY KEY,
  name text NOT NULL CHECK (length(btrim(name)) > 0)
);

CREATE TABLE IF NOT EXISTS leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (length(btrim(name)) > 0),
  phone text NOT NULL CHECK (phone ~ '^[0-9]{10,13}$'),
  vehicle_interest text NOT NULL CHECK (length(btrim(vehicle_interest)) > 0),
  sales_status text NOT NULL DEFAULT 'novo'
    CHECK (sales_status IN ('novo', 'em_atendimento', 'finalizado')),
  seller_id text REFERENCES sellers(id),
  integration_status text NOT NULL DEFAULT 'pendente'
    CHECK (integration_status IN ('pendente', 'integrado', 'falhou')),
  external_id text,
  mock_scenario text NOT NULL DEFAULT 'success'
    CHECK (mock_scenario IN ('success', 'fail_once', 'always_fail')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (integration_status <> 'integrado' OR length(btrim(external_id)) > 0),
  CHECK ((integration_status = 'integrado') = (external_id IS NOT NULL))
);

CREATE INDEX IF NOT EXISTS leads_sales_status_idx ON leads(sales_status);

CREATE TABLE IF NOT EXISTS integration_attempts (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  lead_id uuid NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  attempt_number integer NOT NULL CHECK (attempt_number > 0),
  outcome text NOT NULL CHECK (outcome IN ('integrado', 'falhou')),
  external_id text,
  error_code text,
  error_message text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (lead_id, attempt_number),
  CHECK (outcome <> 'integrado' OR external_id IS NOT NULL),
  CHECK (outcome <> 'falhou' OR error_message IS NOT NULL)
);

COMMIT;
