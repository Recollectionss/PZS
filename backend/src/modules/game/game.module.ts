import { Module } from '@nestjs/common';
import { GameService } from './game.service';
import { GameEntityProviders } from './enitity/game.entity.providers';
import { GameRestController } from './game.rest.controller';

@Module({
  controllers: [GameRestController],
  providers: [GameService, ...GameEntityProviders],
  exports: [GameService],
})
export class GameModule {}
