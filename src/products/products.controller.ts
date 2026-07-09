import { Controller, Get, Param, Query } from '@nestjs/common';
import { ProductsService } from './products.service';

@Controller()
export class ProductsController {
  constructor(private service: ProductsService) {}

  @Get('products')
  findAll(@Query('category') category?: string, @Query('inStock') inStock?: string) {
    return this.service.findAll({ category, inStock: inStock === 'true' });
  }

  @Get('products/:slug')
  findOne(@Param('slug') slug: string) {
    return this.service.findBySlug(slug);
  }

  @Get('variants/:sku/stock')
  stock(@Param('sku') sku: string) {
    return this.service.findBySku(sku);
  }
}
