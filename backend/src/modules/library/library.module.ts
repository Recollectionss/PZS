import { Module } from '@nestjs/common';
import { LibraryController } from './library.controller';
import { LibraryService } from './library.service';
import { LibraryEntityProviders } from './entity/library.entity.providers';
import { GameModule } from '../game/game.module';

@Module({
  controllers: [LibraryController],
  providers: [LibraryService, ...LibraryEntityProviders],
  imports: [GameModule],
})
export class LibraryModule {}
