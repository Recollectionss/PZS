import { Controller, Get, Query, Res } from '@nestjs/common';
import { GameService } from './game.service';
import { Response } from 'express';

@Controller('game')
export class GameWebController {
  constructor(private readonly gameService: GameService) {}

  @Get()
  async findAll(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Res() res: Response,
  ) {
    const games = await this.gameService.getMany(page, limit);

    return res.render('games', {
      title: 'Game Library',
      games,
    });
  }
}
