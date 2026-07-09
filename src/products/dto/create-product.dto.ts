import { IsString, IsArray, IsOptional, IsNumber, Min } from 'class-validator';

class CreateVariantDto {
  @IsString() sku: string;
  @IsOptional() @IsString() size?: string;
  @IsOptional() @IsString() color?: string;
  @IsNumber() @Min(0) price: number;
  @IsOptional() @IsNumber() @Min(0) stockQty?: number;
}

export class CreateProductDto {
  @IsString() slug: string;
  @IsString() name: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsString() category?: string;
  @IsOptional() @IsArray() @IsString({ each: true }) images?: string[];
  @IsOptional() @IsArray() variants?: CreateVariantDto[];
}