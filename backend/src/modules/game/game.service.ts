import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { GAME_ENTITY_REPOSITORY } from '../../shared/constants/constants';
import { GameEntity } from './enitity/game.entity';
import { GameEntityDto } from './dto/game.entity.dto';
import { UpdateGameEntityDto } from './dto/update_game.entity.dto';
import { GameQueryDto } from './dto/game-query.dto';
import { Op, WhereOptions } from 'sequelize';

@Injectable()
export class GameService {
  constructor(
    @Inject(GAME_ENTITY_REPOSITORY)
    private readonly gameEntityRepository: typeof GameEntity,
  ) {}

  async getOne(id: string): Promise<GameEntity> {
    const dataValues = await this.gameEntityRepository.findByPk(id);
    if (!dataValues) {
      throw new NotFoundException('Game not found');
    }
    return dataValues;
  }

  async getMany(
    query: GameQueryDto,
  ): Promise<{ items: GameEntity[]; total: number }> {
    const { page, limit, search, releaseFrom, releaseTo, sortBy, order } =
      query;

    const where: WhereOptions = {};
    if (search) {
      // escape LIKE wildcards so the search is a plain substring match
      const escaped = search.replace(/[\\%_]/g, '\\$&');
      where['title'] = { [Op.iLike]: `%${escaped}%` };
    }
    if (releaseFrom || releaseTo) {
      const range: Record<symbol, Date> = {};
      if (releaseFrom) range[Op.gte] = releaseFrom;
      if (releaseTo) {
        const end = new Date(releaseTo);
        end.setUTCHours(23, 59, 59, 999);
        range[Op.lte] = end;
      }
      where['releaseDate'] = range;
    }

    const { rows, count } = await this.gameEntityRepository.findAndCountAll({
      where,
      order: [
        [sortBy, `${order.toUpperCase()} NULLS LAST`],
        ['title', 'ASC'],
      ],
      limit,
      offset: (page - 1) * limit,
    });
    return { items: rows, total: count };
  }

  async create(data: GameEntityDto): Promise<GameEntity> {
    return this.gameEntityRepository.create({ ...data });
  }

  async update(id: string, data: UpdateGameEntityDto): Promise<GameEntity> {
    const [affectedCount] = await this.gameEntityRepository.update(
      { ...data },
      { where: { id } },
    );
    if (!affectedCount) {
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
