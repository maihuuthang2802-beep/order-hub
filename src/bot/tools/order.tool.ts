import { Tool } from '@anthropic-ai/sdk/resources/messages';

export const lookupOrderTool: Tool = {
  name: 'lookup_order',
  description: 'Tra cứu đơn hàng theo order ID hoặc SĐT khách hàng',
  input_schema: {
    type: 'object',
    properties: {
      orderId: { type: 'string', description: 'ID đơn hàng' },
      phone: { type: 'string', description: 'SĐT khách hàng để lấy lịch sử' },
    },
  },
};

export const createOrderTool: Tool = {
  name: 'create_order',
  description: 'Tạo đơn hàng mới sau khi khách xác nhận mua',
  input_schema: {
    type: 'object',
    properties: {
      sku: { type: 'string' },
      qty: { type: 'number' },
      customerPhone: { type: 'string' },
      customerName: { type: 'string' },
      address: { type: 'string' },
      district: { type: 'string' },
      province: { type: 'string' },
      paymentMethod: { type: 'string', enum: ['cod', 'vnpay', 'momo'] },
    },
    required: ['sku', 'qty', 'customerPhone', 'customerName', 'address', 'district', 'province', 'paymentMethod'],
  },
};
