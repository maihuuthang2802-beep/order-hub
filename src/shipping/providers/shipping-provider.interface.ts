export interface ShippingEstimate {
  provider: string;
  fee: number;
  estimatedDays: number;
}

export interface ShipmentCreated {
  trackingCode: string;
  labelUrl: string;
  fee: number;
  rawResponse: Record<string, any>;
}

export interface ShippingAddress {
  name: string;
  phone: string;
  address: string;
  district: string;
  province: string;
}

export interface IShippingProvider {
  estimate(from: ShippingAddress, to: ShippingAddress, weight: number): Promise<ShippingEstimate>;
  createShipment(order: any, to: ShippingAddress): Promise<ShipmentCreated>;
  getTracking(trackingCode: string): Promise<{ status: string; events: any[] }>;
}
