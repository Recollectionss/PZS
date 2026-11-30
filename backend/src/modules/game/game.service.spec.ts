import { Test, TestingModule } from '@nestjs/testing';
import { Op } from 'sequelize';
import { GameService } from './game.service';
import { GAME_ENTITY_REPOSITORY } from '../../shared/constants/constants';
import { GameQueryDto } from './dto/game-query.dto';

describe('GameService', () => {
  let service: GameService;
  const findAll = jest.fn().mockResolvedValue({ rows: [], count: 0 });

  beforeEach(async () => {
    findAll.mockClear();
    const module: TestingModule = await Test.createTestingModule({
      providers: [GameService],
    })
      .useMocker((token) =>
        token === GAME_ENTITY_REPOSITORY ? { findAndCountAll: findAll } : {},
      )
      .compile();

    service = module.get<GameService>(GameService);
  });

  const query = (extra: Partial<GameQueryDto> = {}) =>
    Object.assign(new GameQueryDto(), extra);

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('returns items with the total count', async () => {
    findAll.mockResolvedValueOnce({ rows: [{ id: '1' }], count: 41 });
    await expect(service.getMany(query())).resolves.toEqual({
      items: [{ id: '1' }],
      total: 41,
    });
  });

  it('uses a page size of 20 by default', () => {
    expect(query().limit).toBe(20);
  });

  it('does not filter by default and paginates', async () => {
    await service.getMany(query({ page: 3, limit: 5 }));
    expect(findAll).toHaveBeenCalledWith(
      expect.objectContaining({ where: {}, limit: 5, offset: 10 }),
    );
  });

  it('searches the title case-insensitively and escapes wildcards', async () => {
    await service.getMany(query({ search: '50%_off' }));
    const { where } = findAll.mock.calls[0][0];
    expect(where.title[Op.iLike]).toBe('%50\\%\\_off%');
  });

  it('filters by release date range including the last day', async () => {
    await service.getMany(
      query({
        releaseFrom: new Date('2020-01-01'),
        releaseTo: new Date('2020-12-31'),
      }),
    );
    const { where } = findAll.mock.calls[0][0];
    expect(where.releaseDate[Op.gte]).toEqual(new Date('2020-01-01'));
    expect(where.releaseDate[Op.lte]).toEqual(
      new Date('2020-12-31T23:59:59.999Z'),
    );
  });

  it('sorts by the requested field and direction', async () => {
    await service.getMany(query({ sortBy: 'title', order: 'asc' }));
    expect(findAll.mock.calls[0][0].order[0]).toEqual([
      'title',
      'ASC NULLS LAST',
    ]);
  });
});
