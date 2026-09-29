import { UserProfileType } from '../constants/constants';

export class UserJwtDataDto {
  sub: string;
  email: string;
  userType: UserProfileType;
}
