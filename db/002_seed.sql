BEGIN;

INSERT INTO sellers(id, name) VALUES
  ('seller-ana', 'Ana Lima'),
  ('seller-bruno', 'Bruno Costa'),
  ('seller-carla', 'Carla Mendes')
ON CONFLICT (id) DO NOTHING;

INSERT INTO leads(id, name, phone, vehicle_interest, seller_id, mock_scenario) VALUES
  ('10000000-0000-4000-8000-000000000001', 'Cliente Exemplo A', '84999990001', 'SUV automático', 'seller-ana', 'success'),
  ('10000000-0000-4000-8000-000000000002', 'Cliente Exemplo B', '84999990002', 'Hatch seminovo', NULL, 'fail_once'),
  ('10000000-0000-4000-8000-000000000003', 'Cliente Exemplo C', '84999990003', 'Sedã familiar', 'seller-bruno', 'always_fail')
ON CONFLICT (id) DO NOTHING;

COMMIT;
