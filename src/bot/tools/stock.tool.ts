import { Tool } from '@anthropic-ai/sdk/resources/messages';

export const stockTool: Tool = {
  name: 'check_stock',
  description: 'Kiểm tra tồn kho và giá của một SKU sản phẩm',
  input_schema: {
    type: 'object',
    properties: {
      sku: { type: 'string', description: 'Mã SKU của sản phẩm, ví dụ: AO-TRANG-S' },
    },
    required: ['sku'],
  },
};
