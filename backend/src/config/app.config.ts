import { registerAs } from '@nestjs/config';
import * as process from 'node:process';

export default registerAs('app', () => ({
  // PORT is what PaaS platforms (Render, Heroku...) inject
  http_port: Number(process.env.APP_PORT || process.env.PORT),
  node_env: String(process.env.NODE_ENV),
  // refresh cookie: `secure` needs HTTPS; a frontend on another site needs sameSite=none
  cookie_secure: process.env.COOKIE_SECURE
    ? process.env.COOKIE_SECURE === 'true'
    : process.env.NODE_ENV === 'production',
  cookie_same_site: (process.env.COOKIE_SAMESITE || 'strict') as
    'strict' | 'lax' | 'none',
  // first allowed frontend origin: Google sign-in started from the frontend returns here
  frontend_origin: (process.env.FRONTEND_ORIGIN || 'http://localhost:5011')
    .split(',')[0]
    .trim(),
}));
