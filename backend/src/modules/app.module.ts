import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { PostgresModule } from './postgres/postgres.module';
import { UserModule } from './user/user.module';
import { GameModule } from './game/game.module';
import { LibraryModule } from './library/library.module';
import { WebModule } from './web/web.module';
import appConfig from '../config/app.config';
import jwtConfig from '../config/jwt.config';
import postgresConfig from '../config/postgres.config';
import googleOauthConfig from '../config/google-oauth.config';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig, jwtConfig, postgresConfig, googleOauthConfig],
    }),
    AuthModule,
    PostgresModule,
    UserModule,
    GameModule,
    LibraryModule,
    WebModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
