import { registerAs } from '@nestjs/config';
import * as process from 'node:process';

export default registerAs('googleOauth', () => ({
  client_id: process.env.GOOGLE_CLIENT_ID || 'not-configured',
  secret: process.env.GOOGLE_SECRET || 'not-configured',
  callback_url:
    process.env.GOOGLE_CALLBACK_URL ||
    'http://localhost:5010/api/auth/google/callback',
}));
