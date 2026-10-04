import { LIBRARY_ENTITY_REPOSITORY } from '../../../shared/constants/constants';
import { LibraryEntity } from './library.entity';

export const LibraryEntityProviders = [
  {
    provide: LIBRARY_ENTITY_REPOSITORY,
    useValue: LibraryEntity,
  },
];
