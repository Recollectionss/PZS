import {
  Controller,
  DefaultValuePipe,
  Get,
  ParseIntPipe,
  Query,
  Res,
} from '@nestjs/common';
import { GameService } from '../game/game.service';
import { Response } from 'express';

@Controller('games')
export class GameWebController {
  constructor(private readonly gameService: GameService) {}

  @Get()
  async findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Res() res: Response,
  ) {
    const games = await this.gameService.getMany(page, limit);

    return res.render('games', {
      title: 'Game Library',
      // Handlebars cannot read Sequelize getters, so pass plain objects
      games: games.map((game) => game.get({ plain: true })),
    });
  }
}
