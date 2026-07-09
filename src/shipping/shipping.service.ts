import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Shipment } from './entities/shipment.entity';
import { GhnProvider } from './providers/ghn.provider';
import { GhtkProvider } from './providers/ghtk.provider';
import { JntProvider } from './providers/jnt.provider';
import { OrdersService } from '../orders/orders.service';

@Injectable()
export class ShippingService {
  constructor(
    @InjectRepository(Shipment) private repo: Repository<Shipment>,
    private ordersService: OrdersService,
    private ghn: GhnProvider,
    private ghtk: GhtkProvider,
    private jnt: JntProvider,
  ) {}

  async estimate(orderId: string) {
    const order = await this.ordersService.findById(orderId);
    const to = order.shippingAddress as any;
    const from = { name: 'LocalBrand', phone: '0900000000', address: '1 Nguyễn Huệ', district: 'Q1', province: 'TP.HCM' };
    const weight = 500;

    const [ghn, ghtk, jnt] = await Promise.all([
      this.ghn.estimate(from, to, weight).catch(() => null),
      this.ghtk.estimate(from, to, weight).catch(() => null),
      this.jnt.estimate(from, to, weight).catch(() => null),
    ]);

    return { ghn, ghtk, jnt };
  }

  async createShipment(orderId: string, provider: 'ghn' | 'ghtk' | 'jnt'): Promise<Shipment> {
    const order = await this.ordersService.findById(orderId);
    const to = order.shippingAddress as any;
    const providers = { ghn: this.ghn, ghtk: this.ghtk, jnt: this.jnt };
    const result = await providers[provider].createShipment(order, to);

    const shipment = this.repo.create({
      orderId,
      provider,
      trackingCode: result.trackingCode,
      fee: result.fee,
      labelUrl: result.labelUrl,
      rawResponse: result.rawResponse,
    });
    return this.repo.save(shipment);
  }

  async getShipment(orderId: string): Promise<Shipment> {
    const shipment = await this.repo.findOne({ where: { orderId } });
    if (!shipment) throw new NotFoundException(`No shipment for order ${orderId}`);
    return shipment;
  }
}
