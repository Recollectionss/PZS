import { Module } from '@nestjs/common';
import { GameController } from './game.controller';
import { GameService } from './game.service';
import { GameEntityProviders } from './enitity/game.entity.providers';

@Module({
  controllers: [GameController],
  providers: [GameService, ...GameEntityProviders],
  exports: [GameService],
})
export class GameModule {}
