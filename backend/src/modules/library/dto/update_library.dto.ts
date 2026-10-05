import { LibraryStatus } from '../../../shared/constants/constants';
import { IsEnum, IsNotEmpty, IsString, IsUUID } from 'class-validator';

export class UpdateLibraryDto {
  @IsNotEmpty()
  @IsString()
  @IsUUID()
  id: string;

  @IsNotEmpty()
  @IsString()
  @IsUUID()
  gameId: string;

  @IsNotEmpty()
  @IsEnum(LibraryStatus)
  status: LibraryStatus;
}
