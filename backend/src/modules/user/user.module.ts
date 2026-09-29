import { Module } from '@nestjs/common';
import { UserService } from './user.service';
import { UserEntityProviders } from './entity/user.entity.providers';

@Module({
  providers: [UserService, ...UserEntityProviders],
  exports: [UserService],
})
export class UserModule {}
