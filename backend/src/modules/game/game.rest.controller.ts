import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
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
import { UpdateGameEntityDto } from './dto/update_game.entity.dto';

@Controller('game')
export class GameRestController {
  constructor(private readonly gameService: GameService) {}

  @Get(':id')
  async getOne(@Param('id') id: number) {
    return this.gameService.getOne(id);
  }

  @Get()
  async getMany(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ) {
    return this.gameService.getMany(page, limit);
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
  async update(@Param('id') id: string, @Body() data: UpdateGameEntityDto) {
    return this.gameService.update(id, data);
  }

  @UseGuards(JwtGuard, RolesGuard)
  @Roles(UserProfileType.ADMIN)
  @Delete(':id')
  async delete(@Param('id') id: string) {
    return this.gameService.delete(id);
  }
}
