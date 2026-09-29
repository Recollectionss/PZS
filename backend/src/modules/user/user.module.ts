import { Module } from '@nestjs/common';
import { UserService } from './user.service';
import { UserEntityProviders } from './entity/user.entity.providers';
import { UserController } from './user.controller';

@Module({
  providers: [UserService, ...UserEntityProviders],
  exports: [UserService],
  controllers: [UserController],
})
export class UserModule {}
