import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { UserModule } from '../user/user.module';
import { BcryptService } from './hashing/bcrypt/bcrypt.service';
import { HashingService } from './hashing/hashing.service';
import { JwtAuthService } from './jwt/jwt_auth.service';
import { JwtModule } from '@nestjs/jwt';
import { ConfigType } from '@nestjs/config';
import appConfig from '../../config/app.config';
import jwtConfig from '../../config/jwt.config';
import { loadPrivateKey, loadPublicKey } from '../../shared/keys';
import { JwtStrategy } from './strategy/jwt.strategy';
import { RefreshJwtStrategy } from './strategy/refresh-jwt.strategy';
import { GoogleStrategy } from './strategy/google.strategy';

@Module({
  controllers: [AuthController],
  providers: [
    AuthService,
    { provide: HashingService, useClass: BcryptService },
    JwtAuthService,
    JwtStrategy,
    RefreshJwtStrategy,
    GoogleStrategy,
  ],
  imports: [
    UserModule,
    JwtModule.registerAsync({
      inject: [jwtConfig.KEY, appConfig.KEY],
      useFactory: (
        jwtConf: ConfigType<typeof jwtConfig>,
        appConf: ConfigType<typeof appConfig>,
      ) => {
        const env = appConf.node_env;
        return {
          privateKey: loadPrivateKey(env),
          publicKey: loadPublicKey(env),
          signOptions: {
            algorithm: 'RS256',
            issuer: jwtConf.iss,
          },
        };
      },
    }),
  ],
})
export class AuthModule {}
