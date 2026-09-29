import { IsEmailDecorator } from '../decorators/is-email.decorator';
import { IsPasswordDecorator } from '../decorators/is-password.decorator';

export class UserAuthDto {
  @IsEmailDecorator()
  email: string;

  @IsPasswordDecorator()
  password: string;
}
