import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { CustomersService } from './customers.service';
import { Customer } from './entities/customer.entity';

describe('CustomersService', () => {
  let service: CustomersService;
  const repo = { findOne: jest.fn(), save: jest.fn(), create: jest.fn() };

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        CustomersService,
        { provide: getRepositoryToken(Customer), useValue: repo },
      ],
    }).compile();
    service = module.get(CustomersService);
    jest.clearAllMocks();
  });

  it('upsertByPhone normalizes phone and upserts', async () => {
    repo.findOne.mockResolvedValue(null);
    repo.create.mockReturnValue({ phone: '+84912345678', name: 'Lan' });
    repo.save.mockResolvedValue({ id: '1', phone: '+84912345678', name: 'Lan' });
    const result = await service.upsertByPhone('0912345678', { name: 'Lan' });
    expect(result.phone).toBe('+84912345678');
  });
});
