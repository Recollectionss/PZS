import {
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  LIBRARY_ENTITY_REPOSITORY,
  UserProfileType,
} from '../../shared/constants/constants';
import { LibraryEntity } from './entity/library.entity';
import { GameEntity } from '../game/enitity/game.entity';
import { UserJwtDataDto } from '../../shared/dto/user-jwt-data.dto';
import { LibraryDto } from './dto/library.dto';
import { UpdateLibraryDto } from './dto/update_library.dto';
import { GameService } from '../game/game.service';
import { CreateLibraryDto } from './dto/create_library.dto';

@Injectable()
export class LibraryService {
  constructor(
    @Inject(LIBRARY_ENTITY_REPOSITORY)
    private readonly libraryEntityRepository: typeof LibraryEntity,
    private readonly gameService: GameService,
  ) {}

  async get(page: number, limit: number, userData: UserJwtDataDto) {
    page = Math.max(1, page);
    limit = Math.min(Math.max(1, limit), 100);
    const offset = (page - 1) * limit;
    return await this.libraryEntityRepository.findAll({
      limit,
      offset,
      where: { userId: userData.sub },
      include: [GameEntity],
      order: [['createdAt', 'DESC']],
    });
  }

  async addRecord(
    userData: UserJwtDataDto,
    data: CreateLibraryDto,
  ): Promise<LibraryDto> {
    if (!(await this.gameService.checkGameExists(data.gameId))) {
      throw new NotFoundException('Game not found');
    }

    const existing = await this.libraryEntityRepository.findOne({
      where: {
        userId: userData.sub,
        gameId: data.gameId,
      },
    });

    if (existing) {
      throw new ConflictException('Game already in library');
    }

    return await this.libraryEntityRepository.create({
      ...data,
      userId: userData.sub,
    });
  }

  async update(userData: UserJwtDataDto, data: UpdateLibraryDto) {
    if (!(await this.gameService.checkGameExists(data.gameId))) {
      throw new NotFoundException('Game not found');
    }
    const [affectedCount] = await this.libraryEntityRepository.update(
      { gameId: data.gameId, status: data.status },
      { where: { id: data.id, userId: userData.sub } },
    );
    if (!affectedCount) {
      throw new NotFoundException('Record not found');
    }
    return this.libraryEntityRepository.findByPk(data.id);
  }

  async delete(id: string, userData: UserJwtDataDto): Promise<void> {
    const dataValues = await this.libraryEntityRepository.findByPk(id);
    if (!dataValues) {
      throw new NotFoundException('Record not found');
    }

    if (userData.userType !== UserProfileType.ADMIN) {
      if (dataValues.userId !== userData.sub) {
        throw new ForbiddenException(
          'Another user created this record, you cannot delete this',
        );
      }
    }

    await dataValues.destroy();
    return;
  }
}
