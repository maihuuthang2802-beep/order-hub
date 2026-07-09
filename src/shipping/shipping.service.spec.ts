import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ShippingService } from './shipping.service';
import { Shipment } from './entities/shipment.entity';
import { GhnProvider } from './providers/ghn.provider';
import { GhtkProvider } from './providers/ghtk.provider';
import { JntProvider } from './providers/jnt.provider';
import { OrdersService } from '../orders/orders.service';

describe('ShippingService', () => {
  let service: ShippingService;
  const shipmentRepo = { findOne: jest.fn(), save: jest.fn(), create: jest.fn() };
  const ordersService = { findById: jest.fn() };
  const ghn = { estimate: jest.fn().mockResolvedValue({ provider: 'ghn', fee: 30000, estimatedDays: 2 }) };
  const ghtk = { estimate: jest.fn().mockResolvedValue({ provider: 'ghtk', fee: 28000, estimatedDays: 3 }) };
  const jnt = { estimate: jest.fn().mockResolvedValue({ provider: 'jnt', fee: 25000, estimatedDays: 3 }) };

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        ShippingService,
        { provide: getRepositoryToken(Shipment), useValue: shipmentRepo },
        { provide: OrdersService, useValue: ordersService },
        { provide: GhnProvider, useValue: ghn },
        { provide: GhtkProvider, useValue: ghtk },
        { provide: JntProvider, useValue: jnt },
      ],
    }).compile();
    service = module.get(ShippingService);
  });

  it('estimate queries all 3 providers in parallel', async () => {
    ordersService.findById.mockResolvedValue({
      shippingAddress: { name: 'Lan', phone: '+84912345678', address: '123 Đường X', district: 'Q1', province: 'TP.HCM' },
    });
    const result = await service.estimate('order-1');
    expect(result).toHaveProperty('ghn');
    expect(result).toHaveProperty('ghtk');
    expect(result).toHaveProperty('jnt');
    expect(ghn.estimate).toHaveBeenCalledTimes(1);
    expect(ghtk.estimate).toHaveBeenCalledTimes(1);
    expect(jnt.estimate).toHaveBeenCalledTimes(1);
  });
});
