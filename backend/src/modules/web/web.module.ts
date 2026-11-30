import { Module } from '@nestjs/common';
import { GameModule } from '../game/game.module';
import { MainPageController } from './main-page.controller';
import { GameWebController } from './game.web.controller';
import { AuthWebController } from './auth.web.controller';
import { CabinetWebController } from './cabinet.web.controller';

/** Server-side rendered pages (handlebars views in /views). The REST API lives under /api. */
@Module({
  imports: [GameModule],
  controllers: [
    MainPageController,
    GameWebController,
    AuthWebController,
    CabinetWebController,
  ],
})
export class WebModule {}
