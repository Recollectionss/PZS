import { UserEntity } from './user.entity';
import { USER_ENTITY_REPOSITORY } from '../../../shared/constants/constants';

export const UserEntityProviders = [
  {
    provide: USER_ENTITY_REPOSITORY,
    useValue: UserEntity,
  },
];
