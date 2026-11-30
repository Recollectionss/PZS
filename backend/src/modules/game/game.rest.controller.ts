import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { GameService } from './game.service';
import { UserProfileType } from '../../shared/constants/constants';
import { RolesGuard } from '../../shared/guard/roles/roles.guard';
import { JwtGuard } from '../../shared/guard/jwt.guard';
import { Roles } from '../../shared/decorators/roles/roles.decorator';
import { GameEntityDto } from './dto/game.entity.dto';
import { GameQueryDto } from './dto/game-query.dto';
import { UpdateGameEntityDto } from './dto/update_game.entity.dto';

@Controller('game')
export class GameRestController {
  constructor(private readonly gameService: GameService) {}

  @Get(':id')
  async getOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.gameService.getOne(id);
  }

  @Get()
  async getMany(@Query() query: GameQueryDto) {
    const { items, total } = await this.gameService.getMany(query);
    return { items, total, page: query.page, limit: query.limit };
  }

  @UseGuards(JwtGuard, RolesGuard)
  @Roles(UserProfileType.ADMIN)
  @Post()
  async create(@Body() data: GameEntityDto) {
    return this.gameService.create(data);
  }

  @UseGuards(JwtGuard, RolesGuard)
  @Roles(UserProfileType.ADMIN)
  @Put(':id')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() data: UpdateGameEntityDto,
  ) {
    return this.gameService.update(id, data);
  }

  @UseGuards(JwtGuard, RolesGuard)
  @Roles(UserProfileType.ADMIN)
  @Delete(':id')
  async delete(@Param('id', ParseUUIDPipe) id: string) {
    return this.gameService.delete(id);
  }
}
