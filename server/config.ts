export const config = {
  host: '127.0.0.1',
  apiPort: Number(process.env.API_PORT ?? 3001),
  mockPort: Number(process.env.MOCK_CRM_PORT ?? 3002),
  mockCrmUrl: process.env.MOCK_CRM_URL ?? 'http://127.0.0.1:3002',
  databaseUrl: process.env.DATABASE_URL ??
    'postgres://dealertech:dealertech_local@127.0.0.1:54329/dealertech_challenge',
  webOrigin: process.env.WEB_ORIGIN ?? 'http://127.0.0.1:5173',
};
