import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './entities/product.entity';
import { Variant } from './entities/variant.entity';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product) private productRepo: Repository<Product>,
    @InjectRepository(Variant) private variantRepo: Repository<Variant>,
  ) {}

  async findAll(filters: { category?: string; inStock?: boolean }) {
    const where: any = { status: 'active' };
    if (filters.category) where.category = filters.category;
    const products = await this.productRepo.find({ where, relations: { variants: true } });
    if (filters.inStock) {
      return products.filter(p => p.variants.some(v => v.stockQty - v.reservedQty > 0));
    }
    return products;
  }

  async findBySlug(slug: string) {
    const product = await this.productRepo.findOne({ where: { slug, status: 'active' }, relations: { variants: true } });
    if (!product) throw new NotFoundException(`Product ${slug} not found`);
    return product;
  }

  async findBySku(sku: string) {
    const variant = await this.variantRepo.findOne({ where: { sku }, relations: { product: true } });
    if (!variant) throw new NotFoundException(`SKU ${sku} not found`);
    return { ...variant, available: variant.stockQty - variant.reservedQty };
  }
}
