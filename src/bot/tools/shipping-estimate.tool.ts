import { Tool } from '@anthropic-ai/sdk/resources/messages';

export const shippingEstimateTool: Tool = {
  name: 'estimate_shipping',
  description: 'Tính phí vận chuyển cho địa chỉ khách hàng',
  input_schema: {
    type: 'object',
    properties: {
      orderId: { type: 'string', description: 'ID đơn hàng cần tính phí ship' },
    },
    required: ['orderId'],
  },
};
