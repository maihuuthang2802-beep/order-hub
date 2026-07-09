import { IsString, IsArray, IsEnum, ValidateNested, IsNumber, Min, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';

class OrderItemDto {
  @IsString() sku: string;
  @IsNumber() @Min(1) qty: number;
}

class CustomerDto {
  @IsString() phone: string;
  @IsString() name: string;
  @IsString() address: string;
  @IsString() district: string;
  @IsString() province: string;
}

export class CreateOrderDto {
  @ValidateNested() @Type(() => CustomerDto) customer: CustomerDto;
  @IsArray() @ValidateNested({ each: true }) @Type(() => OrderItemDto) items: OrderItemDto[];
  @IsEnum(['cod', 'vnpay', 'momo']) paymentMethod: 'cod' | 'vnpay' | 'momo';
  @IsEnum(['web', 'facebook', 'shopee', 'lazada', 'tiktok', 'manual']) channel: string;
  @IsString() idempotencyKey: string;
  @IsOptional() @IsString() notes?: string;
}
