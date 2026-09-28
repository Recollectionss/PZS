import { registerAs } from '@nestjs/config';
import * as process from 'node:process';

export default registerAs('app', () => ({
  http_port: Number(process.env.APP_PORT),
  node_env: String(process.env.NODE_ENV),
}));
