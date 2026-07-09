import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './entities/product.entity';
import { Variant } from './entities/variant.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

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

  async findById(id: string) {
    const product = await this.productRepo.findOne({ where: { id }, relations: { variants: true } });
    if (!product) throw new NotFoundException(`Product ${id} not found`);
    return product;
  }

  async findAllAdmin() {
    return this.productRepo.find({ relations: { variants: true }, order: { createdAt: 'DESC' } });
  }

  async create(dto: CreateProductDto) {
    const existing = await this.productRepo.findOne({ where: { slug: dto.slug } });
    if (existing) throw new ConflictException(`Slug ${dto.slug} already exists`);
    const variants = dto.variants?.map(v => this.variantRepo.create({ ...v, stockQty: v.stockQty ?? 0 })) || [];
    const product = this.productRepo.create({ ...dto, status: 'active', variants });
    return this.productRepo.save(product);
  }

  async update(id: string, dto: UpdateProductDto) {
    const product = await this.findById(id);
    if (dto.slug && dto.slug !== product.slug) {
      const existing = await this.productRepo.findOne({ where: { slug: dto.slug } });
      if (existing) throw new ConflictException(`Slug ${dto.slug} already exists`);
    }
    Object.assign(product, dto);
    return this.productRepo.save(product);
  }

  async softDelete(id: string) {
    const product = await this.findById(id);
    product.status = 'deleted';
    return this.productRepo.save(product);
  }

  async updateVariant(id: string, data: { price?: number; stockQty?: number }) {
    const variant = await this.variantRepo.findOne({ where: { id } });
    if (!variant) throw new NotFoundException(`Variant ${id} not found`);
    if (data.price !== undefined) variant.price = data.price;
    if (data.stockQty !== undefined) variant.stockQty = data.stockQty;
    return this.variantRepo.save(variant);
  }
}
