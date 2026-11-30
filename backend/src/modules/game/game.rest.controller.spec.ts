import { Test, TestingModule } from '@nestjs/testing';
import { GameRestController } from './game.rest.controller';

describe('GameController', () => {
  let controller: GameRestController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [GameRestController],
    })
      .useMocker(() => ({}))
      .compile();

    controller = module.get<GameRestController>(GameRestController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
