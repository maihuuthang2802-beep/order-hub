import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ProductsService } from './products.service';
import { Product } from './entities/product.entity';
import { Variant } from './entities/variant.entity';

const mockProduct = { id: '1', slug: 'ao-trang', name: 'Áo trắng', status: 'active', variants: [] };

describe('ProductsService', () => {
  let service: ProductsService;
  const productRepo = { find: jest.fn(), findOne: jest.fn() };
  const variantRepo = { findOne: jest.fn() };

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        ProductsService,
        { provide: getRepositoryToken(Product), useValue: productRepo },
        { provide: getRepositoryToken(Variant), useValue: variantRepo },
      ],
    }).compile();
    service = module.get(ProductsService);
  });

  it('findAll returns active products only', async () => {
    productRepo.find.mockResolvedValue([mockProduct]);
    const result = await service.findAll({});
    expect(productRepo.find).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({ status: 'active' }),
    }));
  });

  it('findBySku returns variant with available stock', async () => {
    variantRepo.findOne.mockResolvedValue({ sku: 'AO-S', stockQty: 10, reservedQty: 2 });
    const result = await service.findBySku('AO-S');
    expect(result.available).toBe(8);
  });
});
