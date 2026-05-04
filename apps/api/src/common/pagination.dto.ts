import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export class PaginationDto {
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(200)
  limit: number = 25;

  @IsOptional() @Type(() => Number) @IsInt() @Min(0)
  offset: number = 0;

  @IsOptional() @IsString()
  q?: string;

  @IsOptional() @IsString()
  sort?: string;
}

export type Page<T> = { rows: T[]; total: number; limit: number; offset: number };
export const page = <T>(rows: T[], total: number, p: PaginationDto): Page<T> => ({
  rows, total, limit: p.limit, offset: p.offset,
});
