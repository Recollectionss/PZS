import { registerAs } from '@nestjs/config';
import * as process from 'node:process';

export default registerAs('googleOauth', () => ({
  client_id: String(process.env.GOOGLE_CLIENT_ID),
  secret: String(process.env.GOOGLE_SECRET),
  callback_url: String(process.env.GOOGLE_CALLBACK_URL),
}));
