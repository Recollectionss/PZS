import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { UserModule } from '../user/user.module';
import { BcryptService } from './hashing/bcrypt/bcrypt.service';
import { HashingService } from './hashing/hashing.service';
import { JwtAuthService } from './jwt/jwt_auth.service';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigType } from '@nestjs/config';
import appConfig from '../../config/app.config';
import jwtConfig from '../../config/jwt.config';
import { KEYS } from '../../shared/constants/constants';
import { JwtStrategy } from './strategy/jwt.strategy';

@Module({
  controllers: [AuthController],
  providers: [
    AuthService,
    { provide: HashingService, useClass: BcryptService },
    JwtAuthService,
    JwtStrategy,
  ],
  imports: [
    ConfigModule.forRoot({
      load: [jwtConfig, appConfig],
    }),
    UserModule,
    JwtModule.registerAsync({
      imports: [
        ConfigModule.forFeature(appConfig),
        ConfigModule.forFeature(jwtConfig),
      ],
      inject: [jwtConfig.KEY, appConfig.KEY],
      useFactory: (
        jwtConf: ConfigType<typeof jwtConfig>,
        appConf: ConfigType<typeof appConfig>,
      ) => {
        const env = appConf.node_env;
        const privateKeyPath = path.join(
          __dirname,
          `../../config/keys/${KEYS[env].private_key}`,
        );

        const publicKeyPath = path.join(
          __dirname,
          `../../config/keys/${KEYS[env].public_key}`,
        );

        return {
          privateKey: fs.readFileSync(privateKeyPath, 'utf8'),
          publicKey: fs.readFileSync(publicKeyPath, 'utf8'),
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
