import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { IShippingProvider, ShippingEstimate, ShipmentCreated, ShippingAddress } from './shipping-provider.interface';

@Injectable()
export class GhnProvider implements IShippingProvider {
  private readonly baseUrl = 'https://dev-online-gateway.ghn.vn/shiip/public-api';

  constructor(private config: ConfigService) {}

  private get headers() {
    return { 'Token': this.config.get('ghn.token'), 'ShopId': this.config.get('ghn.shopId'), 'Content-Type': 'application/json' };
  }

  async estimate(from: ShippingAddress, to: ShippingAddress, weight: number): Promise<ShippingEstimate> {
    const res = await fetch(`${this.baseUrl}/v2/shipping-order/fee`, {
      method: 'POST',
      headers: this.headers,
      body: JSON.stringify({
        service_type_id: 2,
        to_district_id: 0,
        to_ward_code: '0',
        weight,
        insurance_value: 0,
      }),
    });
    const data = await res.json();
    return { provider: 'ghn', fee: data?.data?.total || 0, estimatedDays: 2 };
  }

  async createShipment(order: any, to: ShippingAddress): Promise<ShipmentCreated> {
    const res = await fetch(`${this.baseUrl}/v2/shipping-order/create`, {
      method: 'POST',
      headers: this.headers,
      body: JSON.stringify({
        payment_type_id: order.paymentMethod === 'cod' ? 2 : 1,
        required_note: 'CHOXEMHANGKHONGTHU',
        to_name: to.name,
        to_phone: to.phone,
        to_address: to.address,
        to_district_name: to.district,
        to_province_name: to.province,
        cod_amount: order.paymentMethod === 'cod' ? Number(order.total) : 0,
        weight: 500,
        items: order.items?.map((i: any) => ({ name: i.variant?.product?.name || 'Item', quantity: i.qty, weight: 200 })),
      }),
    });
    const data = await res.json();
    return {
      trackingCode: data?.data?.order_code,
      labelUrl: data?.data?.label,
      fee: data?.data?.total_fee || 0,
      rawResponse: data,
    };
  }

  async getTracking(trackingCode: string) {
    const res = await fetch(`${this.baseUrl}/v2/shipping-order/detail`, {
      method: 'POST',
      headers: this.headers,
      body: JSON.stringify({ order_code: trackingCode }),
    });
    const data = await res.json();
    return { status: data?.data?.status, events: data?.data?.log || [] };
  }
}
