import { LibraryStatus } from '../../../shared/constants/constants';

export class LibraryDto {
  id: string;
  userId: string;
  gameId: string;
  status: LibraryStatus;
}
