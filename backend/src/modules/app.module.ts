import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { PostgresModule } from './postgres/postgres.module';
import { UserModule } from './user/user.module';
import { GameModule } from './game/game.module';

@Module({
  imports: [AuthModule, PostgresModule, UserModule, GameModule],
  controllers: [],
  providers: [],
})
export class AppModule {}
