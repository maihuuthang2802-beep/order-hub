import { Test } from '@nestjs/testing';
import { getRepositoryToken, getDataSourceToken } from '@nestjs/typeorm';
import { OrdersService } from './orders.service';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { CustomersService } from '../customers/customers.service';
import { ProductsService } from '../products/products.service';

describe('OrdersService', () => {
  let service: OrdersService;
  const orderRepo = { findOne: jest.fn(), save: jest.fn(), find: jest.fn() };
  const dataSource = { transaction: jest.fn() };
  const customersService = { upsertByPhone: jest.fn(), updateTotals: jest.fn() };
  const productsService = { findBySku: jest.fn() };

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        OrdersService,
        { provide: getRepositoryToken(Order), useValue: orderRepo },
        { provide: getRepositoryToken(OrderItem), useValue: {} },
        { provide: getDataSourceToken(), useValue: dataSource },
        { provide: CustomersService, useValue: customersService },
        { provide: ProductsService, useValue: productsService },
      ],
    }).compile();
    service = module.get(OrdersService);
    jest.clearAllMocks();
  });

  it('returns existing order when idempotency key matches', async () => {
    orderRepo.findOne.mockResolvedValueOnce({ id: 'existing', idempotencyKey: 'key1' });
    const dto = { idempotencyKey: 'key1', customer: { phone: '0912345678' }, items: [], channel: 'web', paymentMethod: 'cod' } as any;
    const result = await service.create(dto);
    expect(result.id).toBe('existing');
    expect(dataSource.transaction).not.toHaveBeenCalled();
  });
});
