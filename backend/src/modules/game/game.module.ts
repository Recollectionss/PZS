import { Module } from '@nestjs/common';
import { GameService } from './game.service';
import { GameEntityProviders } from './enitity/game.entity.providers';
import { GameRestController } from './game.rest.controller';
import { GameWebController } from './game.web.controller';

@Module({
  controllers: [GameRestController, GameWebController],
  providers: [GameService, ...GameEntityProviders],
  exports: [GameService],
})
export class GameModule {}
