import {
  ForbiddenException,
  Inject,
  Injectable,
  InternalServerErrorException,
  RequestTimeoutException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigType } from '@nestjs/config';
import jwtConfig from '../../../config/jwt.config';
import appConfig from '../../../config/app.config';
import { loadPrivateKey } from '../../../shared/keys';
import { UserJwtDataDto } from '../../../shared/dto/user-jwt-data.dto';

@Injectable()
export class JwtAuthService {
  private readonly privateKey: string;
  constructor(
    private jwtService: JwtService,
    @Inject(jwtConfig.KEY)
    private readonly jwtConf: ConfigType<typeof jwtConfig>,
    @Inject(appConfig.KEY)
    private readonly appConf: ConfigType<typeof appConfig>,
  ) {
    this.privateKey = loadPrivateKey(this.appConf.node_env);
  }

  generateTokens(payload: UserJwtDataDto) {
    return {
      refreshToken: this.generateRefreshToken(payload.sub),
      accessToken: this.generateAccessToken(payload),
    };
  }

  async verify(token: string) {
    try {
      await this.jwtService.verifyAsync(token);
      return;
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        throw new RequestTimeoutException('Token has expired');
      } else if (error.name === 'JsonWebTokenError') {
        throw new ForbiddenException('Invalid JWT token');
      } else {
        throw new InternalServerErrorException('Token validation error');
      }
    }
  }

  private generateRefreshToken(sub: string): string {
    return this.jwtService.sign(
      { sub },
      {
        algorithm: 'RS256',
        privateKey: this.privateKey,
        expiresIn: this.jwtConf.refresh_ttl,
        issuer: this.jwtConf.iss,
      },
    );
  }

  private generateAccessToken(payload: UserJwtDataDto): string {
    return this.jwtService.sign(payload, {
      algorithm: 'RS256',
      privateKey: this.privateKey,
      expiresIn: this.jwtConf.access_ttl,
      issuer: this.jwtConf.iss,
    });
  }
}
