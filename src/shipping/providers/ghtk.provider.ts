import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { IShippingProvider, ShippingEstimate, ShipmentCreated, ShippingAddress } from './shipping-provider.interface';

@Injectable()
export class GhtkProvider implements IShippingProvider {
  private readonly baseUrl = 'https://services.giaohangtietkiem.vn';

  constructor(private config: ConfigService) {}

  private get headers() {
    return { 'Token': this.config.get('ghtk.token'), 'Content-Type': 'application/json' };
  }

  async estimate(from: ShippingAddress, to: ShippingAddress, weight: number): Promise<ShippingEstimate> {
    const res = await fetch(
      `${this.baseUrl}/services/shipment/fee?pick_province=${from.province}&pick_district=${from.district}&province=${to.province}&district=${to.district}&weight=${weight}&value=0&transport=road`,
      { headers: this.headers },
    );
    const data = await res.json();
    return { provider: 'ghtk', fee: data?.fee?.fee || 0, estimatedDays: 3 };
  }

  async createShipment(order: any, to: ShippingAddress): Promise<ShipmentCreated> {
    const res = await fetch(`${this.baseUrl}/services/shipment/order`, {
      method: 'POST',
      headers: this.headers,
      body: JSON.stringify({
        order: {
          id: order.id,
          pick_name: 'LocalBrand',
          pick_money: order.paymentMethod === 'cod' ? Number(order.total) : 0,
          name: to.name,
          address: to.address,
          province: to.province,
          district: to.district,
          tel: to.phone,
          weight: 500,
        },
        products: order.items?.map((i: any) => ({ name: i.variant?.product?.name || 'Item', weight: 0.2, quantity: i.qty })),
      }),
    });
    const data = await res.json();
    return { trackingCode: data?.order?.label, labelUrl: '', fee: data?.order?.fee || 0, rawResponse: data };
  }

  async getTracking(trackingCode: string) {
    const res = await fetch(`${this.baseUrl}/services/shipment/v2/${trackingCode}`, { headers: this.headers });
    const data = await res.json();
    return { status: data?.order?.status_text, events: data?.order?.log || [] };
  }
}
