import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { GAME_ENTITY_REPOSITORY } from '../../shared/constants/constants';
import { GameEntity } from './enitity/game.entity';
import { GameEntityDto } from './dto/game.entity.dto';
import { UpdateGameEntityDto } from './dto/update_game.entity.dto';

@Injectable()
export class GameService {
  constructor(
    @Inject(GAME_ENTITY_REPOSITORY)
    private readonly gameEntityRepository: typeof GameEntity,
  ) {}

  async getOne(id: number): Promise<GameEntity> {
    const dataValues = await this.gameEntityRepository.findByPk(id);
    if (!dataValues) {
      throw new NotFoundException('Game not found');
    }
    return dataValues;
  }

  async getMany(page: number, limit: number): Promise<GameEntity[]> {
    const offset = (page - 1) * limit;
    return await this.gameEntityRepository.findAll({
      limit,
      offset,
    });
  }

  async create(data: GameEntityDto): Promise<GameEntityDto> {
    return this.gameEntityRepository.create({ data });
  }

  async update(id: string, data: UpdateGameEntityDto): Promise<GameEntityDto> {
    const affectedCount = await this.gameEntityRepository.update(
      { data },
      { where: { id } },
    );
    if (!affectedCount || affectedCount.length < 0) {
      throw new NotFoundException('Game not found');
    }
    return this.gameEntityRepository.findByPk(id);
  }

  async delete(id: string): Promise<void> {
    const dataValues = await this.gameEntityRepository.findByPk(id);
    if (!dataValues) {
      throw new NotFoundException('Game not found');
    }
    await this.gameEntityRepository.destroy({ where: { id } });
  }

  async checkGameExists(id: string): Promise<boolean> {
    return !!(await this.gameEntityRepository.findByPk(id));
  }
}
