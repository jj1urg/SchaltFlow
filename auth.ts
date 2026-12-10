import { defineAuth } from 'void/auth';

export default defineAuth(({ defaults }) => ({
  ...defaults,
  account: {
    ...defaults.account,
    encryptOAuthTokens: true,
  },
  trustedOrigins: [
    'https://schaltflow.arrow-xt.com',
    'http://127.0.0.1:5175',
    'http://127.0.0.1:5173',
    'http://127.0.0.1:5174',
    'http://localhost:5175',
  ],
}));
