export const SEQUELIZE = 'SEQUELIZE';
export const POSTGRES = 'postgres';

export const USER_ENTITY_REPOSITORY = 'USER_ENTITY_REPOSITORY';

export const GAME_ENTITY_REPOSITORY = 'GAME_ENTITY_REPOSITORY';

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

export enum UserProfileType {
  USER = 'USER',
  ADMIN = 'ADMIN',
}
