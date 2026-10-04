import { Module } from '@nestjs/common';
import { LibraryController } from './library.controller';
import { LibraryService } from './library.service';
import { LibraryEntityProviders } from './entity/library.entity.providers';

@Module({
  controllers: [LibraryController],
  providers: [LibraryService, ...LibraryEntityProviders],
})
export class LibraryModule {}
