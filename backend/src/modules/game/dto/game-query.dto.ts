import { Transform, Type } from 'class-transformer';
import {
  IsDate,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export const GAME_SORT_FIELDS = ['title', 'releaseDate', 'createdAt'] as const;
export const SORT_ORDERS = ['asc', 'desc'] as const;

// HTML forms send empty strings for untouched fields: treat them as "not set" (or the default)
const emptyTo = (fallback?: unknown) =>
  Transform(({ obj, key, value }) => (obj[key] === '' ? fallback : value));

export class GameQueryDto {
  @IsOptional()
  @emptyTo(1)
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1;

  @IsOptional()
  @emptyTo(20)
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit: number = 20;

  /** case-insensitive substring of the title */
  @IsOptional()
  @emptyTo()
  @IsString()
  @MaxLength(100)
  search?: string;

  /** release date >= releaseFrom (YYYY-MM-DD) */
  @IsOptional()
  @emptyTo()
  @Type(() => Date)
  @IsDate()
  releaseFrom?: Date;

  /** release date <= releaseTo (YYYY-MM-DD, the whole day is included) */
  @IsOptional()
  @emptyTo()
  @Type(() => Date)
  @IsDate()
  releaseTo?: Date;

  @IsOptional()
  @emptyTo('createdAt')
  @IsIn(GAME_SORT_FIELDS)
  sortBy: (typeof GAME_SORT_FIELDS)[number] = 'createdAt';

  @IsOptional()
  @emptyTo('desc')
  @IsIn(SORT_ORDERS)
  order: (typeof SORT_ORDERS)[number] = 'desc';
}
