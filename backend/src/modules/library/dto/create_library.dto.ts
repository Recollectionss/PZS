import { LibraryStatus } from '../../../shared/constants/constants';
import { IsEnum, IsNotEmpty, IsString, IsUUID } from 'class-validator';

export class CreateLibraryDto {
  @IsNotEmpty()
  @IsString()
  @IsUUID()
  gameId: string;

  @IsNotEmpty()
  @IsEnum(LibraryStatus)
  status: LibraryStatus;
}
