import { Controller, Get, Res } from '@nestjs/common';
import { Response } from 'express';

@Controller()
export class MainPageController {
  @Get()
  index(@Res() res: Response) {
    return res.render('main', { title: 'Game Library' });
  }
}
