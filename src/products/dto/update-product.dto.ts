import { IsString, IsOptional, IsArray, IsEnum } from 'class-validator';

export class UpdateProductDto {
  @IsOptional() @IsString() name?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsString() category?: string;
  @IsOptional() @IsArray() @IsString({ each: true }) images?: string[];
  @IsOptional() @IsEnum(['active', 'hidden', 'deleted']) status?: 'active' | 'hidden' | 'deleted';
  @IsOptional() @IsString() slug?: string;
}