import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { IShippingProvider, ShippingEstimate, ShipmentCreated, ShippingAddress } from './shipping-provider.interface';

@Injectable()
export class JntProvider implements IShippingProvider {
  private readonly baseUrl = 'https://partner.jtexpress.vn/api';

  constructor(private config: ConfigService) {}

  async estimate(_from: ShippingAddress, _to: ShippingAddress, _weight: number): Promise<ShippingEstimate> {
    return { provider: 'jnt', fee: 25000, estimatedDays: 3 };
  }

  async createShipment(order: any, to: ShippingAddress): Promise<ShipmentCreated> {
    const res = await fetch(`${this.baseUrl}/order/create`, {
      method: 'POST',
      headers: { 'apiAccount': this.config.get<string>('jnt.token')!, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        txlogisticid: order.id,
        servicetype: 'EZ',
        receiver: { name: to.name, mobile: to.phone, prov: to.province, city: to.district, address: to.address },
        paytype: order.paymentMethod === 'cod' ? 'CC' : 'PP',
        codvalue: order.paymentMethod === 'cod' ? Number(order.total) : 0,
        itemsvalue: Number(order.subtotal),
        weight: 0.5,
      }),
    });
    const data = await res.json();
    return { trackingCode: data?.data?.billcode, labelUrl: '', fee: 25000, rawResponse: data };
  }

  async getTracking(trackingCode: string) {
    const res = await fetch(`${this.baseUrl}/order/track`, {
      method: 'POST',
      headers: { 'apiAccount': this.config.get<string>('jnt.token')!, 'Content-Type': 'application/json' },
      body: JSON.stringify({ billcodes: [trackingCode] }),
    });
    const data = await res.json();
    return { status: data?.data?.[0]?.status, events: data?.data?.[0]?.traces || [] };
  }
}
