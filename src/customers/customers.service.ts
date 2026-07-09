import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Customer } from './entities/customer.entity';
import { normalizePhone } from '../common/pipes/phone-normalize.pipe';

@Injectable()
export class CustomersService {
  constructor(@InjectRepository(Customer) private repo: Repository<Customer>) {}

  async upsertByPhone(phone: string, data: Partial<Customer>): Promise<Customer> {
    const normalized = normalizePhone(phone);
    let customer = await this.repo.findOne({ where: { phone: normalized } });
    if (customer) {
      Object.assign(customer, data);
    } else {
      customer = this.repo.create({ ...data, phone: normalized });
    }
    return this.repo.save(customer);
  }

  async findByPhone(phone: string): Promise<Customer> {
    const normalized = normalizePhone(phone);
    const customer = await this.repo.findOne({ where: { phone: normalized } });
    if (!customer) throw new NotFoundException(`Customer ${phone} not found`);
    return customer;
  }

  async updateTotals(phone: string, orderTotal: number): Promise<void> {
    const normalized = normalizePhone(phone);
    await this.repo
      .createQueryBuilder()
      .update(Customer)
      .set({
        totalOrders: () => '"totalOrders" + 1',
        totalSpent: () => `"totalSpent" + ${orderTotal}`,
        lastOrderAt: new Date(),
      })
      .where('phone = :phone', { phone: normalized })
      .execute();
  }
}
