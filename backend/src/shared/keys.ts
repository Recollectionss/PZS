import * as fs from 'node:fs';
import * as path from 'node:path';
import { getKeys } from './constants/constants';

/**
 * JWT keys come from env (JWT_PRIVATE_KEY / JWT_PUBLIC_KEY, either a PEM with
 * literal "\n" sequences or the base64 of a PEM), so production images need no key
 * files. Without env vars the key files in src/config/keys are used.
 */
const fromEnv = (value?: string): string | undefined => {
  if (!value) return undefined;
  const pem = value.includes('BEGIN')
    ? value
    : Buffer.from(value, 'base64').toString('utf8');
  return pem.replace(/\\n/g, '\n');
};

const fromFile = (name: string) =>
  fs.readFileSync(path.join(__dirname, '../config/keys', name), 'utf8');

export const loadPrivateKey = (env: string): string =>
  fromEnv(process.env.JWT_PRIVATE_KEY) ?? fromFile(getKeys(env).private_key);

export const loadPublicKey = (env: string): string =>
  fromEnv(process.env.JWT_PUBLIC_KEY) ?? fromFile(getKeys(env).public_key);
