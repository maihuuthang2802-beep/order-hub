import { Controller, Get, Post, Patch, Delete, Param, Body, UseGuards } from '@nestjs/common';
import { ProductsService } from './products.service';
import { JwtAuthGuard } from '../common/guards/jwt.guard';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Controller('admin')
@UseGuards(JwtAuthGuard)
export class AdminProductsController {
  constructor(private service: ProductsService) {}

  @Get('products')
  findAll() { return this.service.findAllAdmin(); }

  @Get('products/:id')
  findOne(@Param('id') id: string) { return this.service.findById(id); }

  @Post('products')
  create(@Body() dto: CreateProductDto) { return this.service.create(dto); }

  @Patch('products/:id')
  update(@Param('id') id: string, @Body() dto: UpdateProductDto) { return this.service.update(id, dto); }

  @Delete('products/:id')
  remove(@Param('id') id: string) { return this.service.softDelete(id); }

  @Patch('variants/:id')
  updateVariant(@Param('id') id: string, @Body() dto: { price?: number; stockQty?: number }) {
    return this.service.updateVariant(id, dto);
  }
}