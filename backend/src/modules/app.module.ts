import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { PostgresModule } from './postgres/postgres.module';
import { UserModule } from './user/user.module';
import { GameModule } from './game/game.module';
import { LibraryModule } from './library/library.module';

@Module({
  imports: [AuthModule, PostgresModule, UserModule, GameModule, LibraryModule],
  controllers: [],
  providers: [],
})
export class AppModule {}
