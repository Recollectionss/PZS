import {
  Body,
  Controller,
  Get,
  Patch,
  Post,
  Put,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { RefreshToken } from './decorators/refresh-token.decorator';
import { UserAuthDto } from './dto/user_auth.dto';
import { Request, Response } from 'express';
import { AuthGuard } from '@nestjs/passport';
import { GoogleOauthGuard } from './guards/google-oauth/google-oauth.guard';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}
  @Post('sign-in')
  async signIn(@Body() data: UserAuthDto, @Res() res: Response) {
    return this.authService.signIn(data, res);
  }

  @Post('sign-up')
  async signUp(@Body() data: UserAuthDto, @Res() res: Response) {
    return this.authService.signUp(data, res);
  }

  @Patch('logout')
  async logout(@Req() req: Request, @Res() res: Response) {
    return this.authService.logout(req, res);
  }

  @UseGuards(AuthGuard('jwt-refresh'))
  @Put('refresh')
  async refresh(@RefreshToken() refreshToken: string, @Res() res: Response) {
    return this.authService.refresh(refreshToken, res);
  }

  @UseGuards(GoogleOauthGuard)
  @Get('google/login')
  googleLogin() {}

  @UseGuards(GoogleOauthGuard)
  @Get('google/callback')
  async googleCallback(@Req() req: Request, @Res() res: Response) {
    return this.authService.googleCallback(req, res);
  }
}
