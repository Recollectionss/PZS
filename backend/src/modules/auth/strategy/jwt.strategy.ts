import { Inject, Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigType } from '@nestjs/config';
import appConfig from '../../../config/app.config';
import { UserJwtDataDto } from '../../../shared/dto/user-jwt-data.dto';
import { loadPublicKey } from '../../../shared/keys';

export class JwtPayload extends UserJwtDataDto {
  exp: number;
  iss: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    @Inject(appConfig.KEY)
    private readonly appConf: ConfigType<typeof appConfig>,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: loadPublicKey(appConf.node_env),
      algorithms: ['RS256'],
    });
  }

  async validate(payload: JwtPayload) {
    return payload as UserJwtDataDto;
  }
}
