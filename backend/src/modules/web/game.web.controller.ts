import { Controller, Get, Query, Res } from '@nestjs/common';
import { GameService } from '../game/game.service';
import { GameQueryDto } from '../game/dto/game-query.dto';
import { Response } from 'express';
import { buildPageItems } from './pagination';

const toDateInput = (date?: Date) =>
  date ? date.toISOString().slice(0, 10) : '';

@Controller('games')
export class GameWebController {
  constructor(private readonly gameService: GameService) {}

  @Get()
  async findAll(@Query() query: GameQueryDto, @Res() res: Response) {
    const { items: games, total } = await this.gameService.getMany(query);
    const totalPages = Math.max(1, Math.ceil(total / query.limit));

    return res.render('games', {
      title: 'Game Library',
      // Handlebars cannot read Sequelize getters, so pass plain objects
      games: games.map((game) => {
        const plain = game.get({ plain: true });
        return {
          ...plain,
          releaseDate: plain.releaseDate
            ? new Date(plain.releaseDate).toLocaleDateString('uk-UA', {
                timeZone: 'UTC',
              })
            : null,
        };
      }),
      // current filters, to fill the form back in and build the paging links
      filters: {
        search: query.search ?? '',
        releaseFrom: toDateInput(query.releaseFrom),
        releaseTo: toDateInput(query.releaseTo),
        sortBy: query.sortBy,
        order: query.order,
      },
      sortOptions: [
        { value: 'createdAt', label: 'Датою додавання' },
        { value: 'title', label: 'Назвою' },
        { value: 'releaseDate', label: 'Датою релізу' },
      ].map((o) => ({ ...o, selected: o.value === query.sortBy })),
      orderOptions: [
        { value: 'desc', label: 'За спаданням' },
        { value: 'asc', label: 'За зростанням' },
      ].map((o) => ({ ...o, selected: o.value === query.order })),
      page: query.page,
      prevPage: query.page > 1 ? query.page - 1 : null,
      totalPages,
      pageItems: buildPageItems(query.page, totalPages),
      total,
      nextPage: query.page < totalPages ? query.page + 1 : null,
    });
  }
}
