import { registerAs } from '@nestjs/config';
import * as process from 'node:process';

export default registerAs('app', () => ({
  http_port: Number(process.env.APP_PORT),
  node_env: String(process.env.NODE_ENV),
  // first allowed frontend origin: Google sign-in started from the frontend returns here
  frontend_origin: (process.env.FRONTEND_ORIGIN || 'http://localhost:5011')
    .split(',')[0]
    .trim(),
}));
