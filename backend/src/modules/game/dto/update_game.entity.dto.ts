import { IsDate, IsString } from 'class-validator';

export class UpdateGameEntityDto {
  @IsString()
  title?: string;

  @IsString()
  description?: string;

  @IsDate()
  releaseDate?: Date;
}
