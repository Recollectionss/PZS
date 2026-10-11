import {BadRequestException, HttpStatus, Inject, Injectable} from '@nestjs/common';
import { UserAuthDto } from './dto/user_auth.dto';
import { UserService } from '../user/user.service';
import { JwtAuthService } from './jwt/jwt_auth.service';
import { HashingService } from './hashing/hashing.service';
import { Request, Response } from 'express';
import { ConfigType } from '@nestjs/config';
import jwtConfig from '../../config/jwt.config';
import { JwtService } from '@nestjs/jwt';
import { JwtPayload } from './strategy/jwt.strategy';
import { OAuthUserDto } from './dto/oauth-user.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly jwtAuthService: JwtAuthService,
    private readonly hashingService: HashingService,
    @Inject(jwtConfig.KEY)
    private readonly jwtConf: ConfigType<typeof jwtConfig>,
    private readonly jwtService: JwtService,
  ) {}

  async signIn(data: UserAuthDto, res: Response) {
    const dataValues = await this.userService.getByEmail(data.email);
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
    data.password = await this.hashingService.setHash(data.password);
    const dataValues = await this.userService.create(data);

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
    res.clearCookie('refreshToken');
    return res.status(HttpStatus.OK).json({});
  }

  async refresh(refreshToken: string, res: Response) {
    await this.jwtAuthService.verify(refreshToken);
    const dataValues = (await this.jwtService.decode(
      refreshToken,
    )) as JwtPayload;
    const userDataValues = await this.userService.getById(dataValues.sub);
    const tokens = this.jwtAuthService.generateTokens({
      sub: userDataValues.id,
      email: userDataValues.email,
      userType: userDataValues.userType,
    });

    this.setTokenInCookie(res, tokens.refreshToken);
    return res.status(HttpStatus.OK).json({ accessToken: tokens.accessToken });
  }

  googleLogin() {}

  async googleCallback(req: Request, res: Response) {}

  private async validatePassword(
    password: string,
    hashedPassword: string,
  ): Promise<void> {
    if (password === '') return;

    if (!(await this.hashingService.compareHash(password, hashedPassword))) {
      throw new BadRequestException('Invalid credentials');
    }
  }

  private setTokenInCookie(res: Response, refreshToken: string) {
    return res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: 'strict',
      maxAge: this.jwtConf.refresh_ttl,
    });
  }

  async validateOAuthUser(data: OAuthUserDto) {
    return this.userService.getByEmail(data.email);
  }
}
