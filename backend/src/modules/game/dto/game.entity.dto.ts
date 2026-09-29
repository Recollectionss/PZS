import { IsDate, IsNotEmpty, IsString } from 'class-validator';

export class GameEntityDto {
  id?: string;

  @IsNotEmpty()
  @IsString()
  title: string;

  @IsString()
  description?: string;

  @IsDate()
  releaseDate?: Date;
}
