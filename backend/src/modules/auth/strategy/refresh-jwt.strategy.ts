import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { JwtPayload } from './jwt.strategy';
import { Request } from 'express';
import { ConfigType } from '@nestjs/config';
import appConfig from '../../../config/app.config';
import { KEYS } from '../../../shared/constants/constants';

@Injectable()
export class RefreshJwtStrategy extends PassportStrategy(
  Strategy,
  'jwt-refresh',
) {
  constructor(
    @Inject(appConfig.KEY)
    private readonly appConf: ConfigType<typeof appConfig>,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (req: Request) => req?.cookies?.refreshToken,
      ]),
      ignoreExpiration: false,
      secretOrKey: fs.readFileSync(
        path.join(
          __dirname,
          `../../../../shared/public-key/${KEYS[appConf.node_env].public_key}`,
        ),
      ),
      algorithms: ['RS256'],
      passReqToCallback: true,
    });
  }

  async validate(req: Request, payload: JwtPayload) {
    const refreshToken = req.cookies?.refreshToken;

    if (!refreshToken) {
      throw new UnauthorizedException(
        'Refresh token is required in HTTP-only cookies',
      );
    }

    return { userId: payload.sub, refreshToken };
  }
}
