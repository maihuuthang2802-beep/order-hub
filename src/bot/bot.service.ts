import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Anthropic from '@anthropic-ai/sdk';
import { ProductsService } from '../products/products.service';
import { OrdersService } from '../orders/orders.service';
import { ShippingService } from '../shipping/shipping.service';
import { ChatService } from '../chat/chat.service';
import { ChatGateway } from '../chat/chat.gateway';
import { stockTool } from './tools/stock.tool';
import { lookupOrderTool, createOrderTool } from './tools/order.tool';
import { shippingEstimateTool } from './tools/shipping-estimate.tool';
import { randomUUID } from 'crypto';

const SYSTEM_PROMPT = `Bạn là trợ lý bán hàng của LocalBrand - thương hiệu thời trang local. 
Trả lời bằng tiếng Việt, ngắn gọn, thân thiện. 
Khi khách hỏi giá/tồn kho, dùng tool check_stock.
Khi khách muốn mua, xác nhận lại thông tin rồi dùng create_order.
Khi không xử lý được, báo sẽ chuyển cho nhân viên hỗ trợ.`;

@Injectable()
export class BotService {
  private readonly logger = new Logger(BotService.name);
  private client: Anthropic;

  constructor(
    private config: ConfigService,
    private products: ProductsService,
    private orders: OrdersService,
    private shipping: ShippingService,
    private chat: ChatService,
    private gateway: ChatGateway,
  ) {
    this.client = new Anthropic({ apiKey: this.config.get('anthropic.apiKey') });
  }

  async handleMessage(conversationId: string, userMessage: string, customerPhone?: string): Promise<void> {
    const history = await this.chat.getMessages(conversationId);
    const messages: Anthropic.MessageParam[] = history.slice(-10).map(m => ({
      role: m.direction === 'inbound' ? 'user' : 'assistant',
      content: m.content,
    }));
    messages.push({ role: 'user', content: userMessage });

    const tools = [stockTool, lookupOrderTool, createOrderTool, shippingEstimateTool];

    try {
      let response = await this.client.messages.create({
        model: 'claude-sonnet-5',
        max_tokens: 1024,
        system: SYSTEM_PROMPT,
        tools,
        messages,
      });

      while (response.stop_reason === 'tool_use') {
        const toolUseBlocks = response.content.filter(b => b.type === 'tool_use');
        const toolResults: Anthropic.ToolResultBlockParam[] = [];

        for (const block of toolUseBlocks) {
          if (block.type !== 'tool_use') continue;
          const result = await this.executeTool(block.name, block.input as any, customerPhone);
          toolResults.push({ type: 'tool_result', tool_use_id: block.id, content: JSON.stringify(result) });
        }

        messages.push({ role: 'assistant', content: response.content });
        messages.push({ role: 'user', content: toolResults });

        response = await this.client.messages.create({
          model: 'claude-sonnet-5',
          max_tokens: 1024,
          system: SYSTEM_PROMPT,
          tools,
          messages,
        });
      }

      const textBlock = response.content.find(b => b.type === 'text');
      if (textBlock?.type === 'text') {
        const reply = await this.chat.sendReply(conversationId, textBlock.text, 'bot');
        this.gateway.pushNewMessage(conversationId, reply);
        await this.sendFacebookReply(conversationId, textBlock.text);
      }
    } catch (err) {
      this.logger.error('Bot error', err);
      await this.chat.escalate(conversationId);
    }
  }

  private async executeTool(name: string, input: any, customerPhone?: string): Promise<any> {
    switch (name) {
      case 'check_stock':
        return this.products.findBySku(input.sku).catch(e => ({ error: e.message }));

      case 'lookup_order':
        if (input.orderId) return this.orders.findById(input.orderId).catch(e => ({ error: e.message }));
        if (input.phone) return this.orders.findByPhone(input.phone).catch(e => ({ error: e.message }));
        return { error: 'Cần orderId hoặc phone' };

      case 'create_order':
        return this.orders.create({
          customer: { phone: input.customerPhone, name: input.customerName, address: input.address, district: input.district, province: input.province },
          items: [{ sku: input.sku, qty: input.qty }],
          paymentMethod: input.paymentMethod,
          channel: 'facebook',
          idempotencyKey: randomUUID(),
          notes: input.notes,
        }).catch(e => ({ error: e.message }));

      case 'estimate_shipping':
        return this.shipping.estimate(input.orderId).catch(e => ({ error: e.message }));

      default:
        return { error: `Unknown tool: ${name}` };
    }
  }

  private async sendFacebookReply(conversationId: string, text: string): Promise<void> {
    const conversation = await this.chat.getConversations().then(c => c.find(x => x.id === conversationId));
    if (!conversation || conversation.channel !== 'facebook') return;

    const pageAccessToken = this.config.get('facebook.pageAccessToken');
    await fetch(`https://graph.facebook.com/v19.0/me/messages?access_token=${pageAccessToken}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        recipient: { id: conversation.channelConversationId },
        message: { text },
      }),
    });
  }
}
