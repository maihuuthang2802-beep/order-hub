import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository, InjectDataSource } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { CustomersService } from '../customers/customers.service';

const VALID_TRANSITIONS: Record<string, string[]> = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['processing', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['delivered', 'cancelled'],
  delivered: ['refunded'],
  cancelled: [],
  refunded: [],
};

function validateTransition(from: string, to: string): void {
  const allowed = VALID_TRANSITIONS[from];
  if (!allowed?.includes(to)) {
    throw new ConflictException(`Cannot transition from ${from} to ${to}`);
  }
}

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order) private orderRepo: Repository<Order>,
    @InjectRepository(OrderItem) private itemRepo: Repository<OrderItem>,
    @InjectDataSource() private dataSource: DataSource,
    private customersService: CustomersService,
  ) {}

  async create(dto: CreateOrderDto): Promise<Order> {
    const existing = await this.orderRepo.findOne({ where: { idempotencyKey: dto.idempotencyKey } });
    if (existing) return existing;

    return this.dataSource.transaction(async (manager) => {
      const customer = await this.customersService.upsertByPhone(dto.customer.phone, {
        name: dto.customer.name,
        defaultAddress: { address: dto.customer.address, district: dto.customer.district, province: dto.customer.province },
      });

      let subtotal = 0;
      const items: Partial<OrderItem>[] = [];

      for (const item of dto.items) {
        const variant = await manager
          .createQueryBuilder()
          .select('variant')
          .from('variants', 'variant')
          .where('variant.sku = :sku', { sku: item.sku })
          .setLock('pessimistic_write')
          .getOne();

        if (!variant) throw new NotFoundException(`SKU ${item.sku} not found`);
        const available = variant.stockQty - variant.reservedQty;
        if (available < item.qty) throw new ConflictException(`SKU ${item.sku} insufficient stock`);

        await manager.query(
          `UPDATE variants SET "reservedQty" = "reservedQty" + $1 WHERE sku = $2`,
          [item.qty, item.sku],
        );

        subtotal += Number(variant.price) * item.qty;
        items.push({ variantId: variant.id, qty: item.qty, price: variant.price });
      }

      const order = manager.create(Order, {
        channel: dto.channel as any,
        customerId: customer.id,
        status: 'pending',
        shippingAddress: { address: dto.customer.address, district: dto.customer.district, province: dto.customer.province },
        subtotal,
        shippingFee: 0,
        discount: 0,
        total: subtotal,
        paymentMethod: dto.paymentMethod as any,
        paymentStatus: 'pending',
        notes: dto.notes,
        idempotencyKey: dto.idempotencyKey,
      });

      const saved = await manager.save(Order, order);
      const orderItems = items.map(i => manager.create(OrderItem, { ...i, orderId: saved.id }));
      await manager.save(OrderItem, orderItems);

      return saved;
    });
  }

  async findById(id: string): Promise<Order> {
    const order = await this.orderRepo.findOne({ where: { id }, relations: { items: true, customer: true } });
    if (!order) throw new NotFoundException(`Order ${id} not found`);
    return order;
  }

  async findByPhone(phone: string): Promise<Order[]> {
    const customer = await this.customersService.findByPhone(phone);
    return this.orderRepo.find({ where: { customerId: customer.id }, relations: { items: true }, order: { createdAt: 'DESC' } });
  }

  async updateStatus(id: string, status: string): Promise<Order> {
    const order = await this.findById(id);
    validateTransition(order.status, status);
    order.status = status as any;

    if (status === 'confirmed') {
      await this.dataSource.transaction(async (manager) => {
        for (const item of order.items) {
          await manager.query(
            `UPDATE variants SET "stockQty" = "stockQty" - $1, "reservedQty" = "reservedQty" - $1 WHERE id = $2`,
            [item.qty, item.variantId],
          );
        }
        await manager.save(Order, order);
      });
      await this.customersService.updateTotals(order.customer.phone, Number(order.total));
      return order;
    }

    return this.orderRepo.save(order);
  }

  async cancel(id: string): Promise<Order> {
    const order = await this.findById(id);
    validateTransition(order.status, 'cancelled');
    return this.dataSource.transaction(async (manager) => {
      for (const item of order.items) {
        if (order.status === 'confirmed' || order.status === 'processing') {
          // confirmed/processing: stockQty was already decremented, restore it
          await manager.query(
            `UPDATE variants SET "stockQty" = "stockQty" + $1 WHERE id = $2`,
            [item.qty, item.variantId],
          );
        } else {
          // pending: only reservedQty was incremented, release it
          await manager.query(
            `UPDATE variants SET "reservedQty" = "reservedQty" - $1 WHERE id = $2`,
            [item.qty, item.variantId],
          );
        }
      }
      order.status = 'cancelled';
      return manager.save(Order, order);
    });
  }
}
