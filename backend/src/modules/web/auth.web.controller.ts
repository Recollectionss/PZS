import { Controller, Get, Res } from '@nestjs/common';
import { Response } from 'express';

@Controller('auth')
export class AuthWebController {
  @Get('login')
  loginPage(@Res() res: Response) {
    return res.render('login', { title: 'Вхід / Реєстрація' });
  }
}
