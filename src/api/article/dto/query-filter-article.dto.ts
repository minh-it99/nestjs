import { IsOptional } from 'class-validator';

export class QueryFilterArticleDto {
  @IsOptional()
  limit: number;

  @IsOptional()
  offset: number;

  @IsOptional()
  tag: string;

  @IsOptional()
  author: string;

  @IsOptional()
  favorited: string;
}
