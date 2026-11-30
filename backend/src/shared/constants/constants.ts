export const SEQUELIZE = 'SEQUELIZE';
export const POSTGRES = 'postgres';

export const USER_ENTITY_REPOSITORY = 'USER_ENTITY_REPOSITORY';

export const GAME_ENTITY_REPOSITORY = 'GAME_ENTITY_REPOSITORY';

export const LIBRARY_ENTITY_REPOSITORY = 'LIBRARY_ENTITY_REPOSITORY';

// which client started the Google sign-in (OAuth `state`)
export const GOOGLE_CLIENT_WEB = 'web';
export const GOOGLE_CLIENT_FRONTEND = 'frontend';

export const KEYS = {
  production: {
    public_key: 'public.pem',
    private_key: 'private.pem',
  },
  development: {
    public_key: 'public.dev.pem',
    private_key: 'private.dev.pem',
  },
};

export const getKeys = (env: string) => KEYS[env] ?? KEYS.development;

export enum UserProfileType {
  USER = 'USER',
  ADMIN = 'ADMIN',
}

export enum LibraryStatus {
  PLANNED = 'PLANNED',
  PLAYING = 'PLAYING',
  COMPLETED = 'COMPLETED',
  ABANDONED = 'ABANDONED',
}
