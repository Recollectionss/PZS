import {
  BadRequestException,
  HttpStatus,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { UserAuthDto } from './dto/user_auth.dto';
import { UserService } from '../user/user.service';
import { JwtAuthService } from './jwt/jwt_auth.service';
import { HashingService } from './hashing/hashing.service';
import { Request, Response } from 'express';
import { ConfigType } from '@nestjs/config';
import jwtConfig from '../../config/jwt.config';
import appConfig from '../../config/app.config';
import { GOOGLE_CLIENT_FRONTEND } from '../../shared/constants/constants';
import { JwtService } from '@nestjs/jwt';
import { JwtPayload } from './strategy/jwt.strategy';
import { OAuthUserDto } from './dto/oauth-user.dto';
import { UserEntity } from '../user/entity/user.entity';

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly jwtAuthService: JwtAuthService,
    private readonly hashingService: HashingService,
    @Inject(jwtConfig.KEY)
    private readonly jwtConf: ConfigType<typeof jwtConfig>,
    private readonly jwtService: JwtService,
    @Inject(appConfig.KEY)
    private readonly appConf: ConfigType<typeof appConfig>,
  ) {}

  async signIn(data: UserAuthDto, res: Response) {
    const dataValues = await this.userService.getByEmail(data.email);
    if (!dataValues) {
      throw new BadRequestException('Invalid credentials');
    }
    await this.validatePassword(data.password, dataValues.password);

    const tokens = this.jwtAuthService.generateTokens({
      sub: dataValues.id,
      email: dataValues.email,
      userType: dataValues.userType,
    });

    this.setTokenInCookie(res, tokens.refreshToken);
    return res.status(HttpStatus.OK).json({
      accessToken: tokens.accessToken,
      email: dataValues.email,
    });
  }

  async signUp(data: UserAuthDto, res: Response) {
    const hashedPassword = await this.hashingService.setHash(data.password);
    const dataValues = await this.userService.create({
      email: data.email,
      password: hashedPassword,
    });

    const tokens = this.jwtAuthService.generateTokens({
      sub: dataValues.id,
      email: dataValues.email,
      userType: dataValues.userType,
    });

    this.setTokenInCookie(res, tokens.refreshToken);
    return res.status(HttpStatus.OK).json({
      accessToken: tokens.accessToken,
      email: dataValues.email,
    });
  }

  async logout(req: Request, res: Response) {
    const refreshToken = req.cookies?.refreshToken;

    if (typeof refreshToken === 'undefined') {
      return res.status(HttpStatus.OK).json({});
    }
    res.clearCookie('refreshToken', this.cookieOptions());
    return res.status(HttpStatus.OK).json({});
  }

  async refresh(refreshToken: string, res: Response) {
    await this.jwtAuthService.verify(refreshToken);
    const dataValues = (await this.jwtService.decode(
      refreshToken,
    )) as JwtPayload;
    const userDataValues = await this.userService.getById(dataValues.sub);
    if (!userDataValues) {
      throw new UnauthorizedException('User not found');
    }
    const tokens = this.jwtAuthService.generateTokens({
      sub: userDataValues.id,
      email: userDataValues.email,
      userType: userDataValues.userType,
    });

    this.setTokenInCookie(res, tokens.refreshToken);
    return res.status(HttpStatus.OK).json({ accessToken: tokens.accessToken });
  }

  async googleCallback(req: Request, res: Response) {
    const user = req.user as UserEntity;
    if (!user) {
      throw new UnauthorizedException('Google authentication failed');
    }

    const tokens = this.jwtAuthService.generateTokens({
      sub: user.id,
      email: user.email,
      userType: user.userType,
    });

    this.setTokenInCookie(res, tokens.refreshToken);
    // The access token is not put in the URL: the client obtains it through
    // PUT /api/auth/refresh using the refresh cookie set above.
    if (req.query.state === GOOGLE_CLIENT_FRONTEND) {
      return res.redirect(
        `${this.appConf.frontend_origin}/auth/google/callback`,
      );
    }
    return res.redirect('/cabinet');
  }

  private async validatePassword(
    password: string,
    hashedPassword: string,
  ): Promise<void> {
    if (
      !hashedPassword ||
      !(await this.hashingService.compareHash(password, hashedPassword))
    ) {
      throw new BadRequestException('Invalid credentials');
    }
  }

  private setTokenInCookie(res: Response, refreshToken: string) {
    return res.cookie('refreshToken', refreshToken, {
      ...this.cookieOptions(),
      // refresh_ttl is in seconds, maxAge is in milliseconds
      maxAge: this.jwtConf.refresh_ttl * 1000,
    });
  }

  private cookieOptions() {
    return {
      httpOnly: true,
      secure: this.appConf.cookie_secure,
      sameSite: this.appConf.cookie_same_site,
    };
  }

  async validateOAuthUser(data: OAuthUserDto) {
    const user = await this.userService.getByEmail(data.email);
    if (user) {
      return user;
    }
    return this.userService.createOAuth(data.email, data.googleId);
  }
}
