import { Controller, Get, Res } from '@nestjs/common';
import { Response } from 'express';

/**
 * Personal cabinet shell. The access token lives in the browser (localStorage),
 * so the page loads the user's library from the REST API (/api/library) itself.
 */
@Controller('cabinet')
export class CabinetWebController {
  @Get()
  cabinet(@Res() res: Response) {
    return res.render('cabinet', { title: 'Особистий кабінет' });
  }
}
