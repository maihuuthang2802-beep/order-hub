import { Controller, Post, Get, Body, Query, Req, BadRequestException } from '@nestjs/common';
import type { Request } from 'express';
import { PaymentsService } from '../payments/payments.service';
import { OrdersService } from '../orders/orders.service';
import { ShippingService } from '../shipping/shipping.service';
import { BotService } from '../bot/bot.service';
import { ChatService } from '../chat/chat.service';
import { verifyHmacSha256 } from '../common/utils/signature.util';
import { ConfigService } from '@nestjs/config';

@Controller('webhooks')
export class WebhooksController {
  constructor(
    private payments: PaymentsService,
    private orders: OrdersService,
    private shipping: ShippingService,
    private config: ConfigService,
    private bot: BotService,
    private chat: ChatService,
  ) {}

  @Post('vnpay')
  async vnpay(@Query() query: Record<string, string>) {
    if (!this.payments.verifyVnpay(query)) throw new BadRequestException('Invalid VNPay signature');
    const orderId = query['vnp_TxnRef'];
    const isPaid = query['vnp_ResponseCode'] === '00';
    await this.payments.recordPayment(orderId, 'vnpay', isPaid ? 'paid' : 'failed', query['vnp_TransactionNo'], Number(query['vnp_Amount']) / 100, query);
    if (isPaid) {
      const order = await this.orders.findById(orderId);
      if (order.status === 'pending') {
        await this.orders.updateStatus(orderId, 'confirmed');
      }
    }
    return { RspCode: '00', Message: 'Confirm Success' };
  }

  @Post('momo')
  async momo(@Body() body: Record<string, any>) {
    if (!this.payments.verifyMomo(body)) throw new BadRequestException('Invalid MoMo signature');
    const orderId = body.orderId;
    const isPaid = body.resultCode === 0;
    await this.payments.recordPayment(orderId, 'momo', isPaid ? 'paid' : 'failed', body.transId, body.amount, body);
    if (isPaid) {
      const order = await this.orders.findById(orderId);
      if (order.status === 'pending') {
        await this.orders.updateStatus(orderId, 'confirmed');
      }
    }
    return { status: 200 };
  }

  @Post('ghn')
  async ghn(@Body() body: any, @Req() req: Request) {
    const sig = req.headers['x-ghn-signature'] as string;
    if (!verifyHmacSha256(Buffer.from((req as any).rawBody!).toString('utf8'), this.config.get<string>('ghn.token')!, sig)) {
      throw new BadRequestException('Invalid GHN signature');
    }
    return { success: true };
  }

  @Post('ghtk')
  async ghtk(@Body() body: any, @Req() req: Request) {
    const sig = req.headers['x-ghtk-signature'] as string;
    if (!sig || !verifyHmacSha256(JSON.stringify(body), this.config.get<string>('ghtk.token')!, sig)) {
      throw new BadRequestException('Invalid GHTK signature');
    }
    return { success: true };
  }

  @Post('jnt')
  async jnt(@Body() body: any, @Req() req: Request) {
    const sig = req.headers['x-jnt-signature'] as string;
    if (!sig || !verifyHmacSha256(JSON.stringify(body), this.config.get<string>('jnt.token')!, sig)) {
      throw new BadRequestException('Invalid JNT signature');
    }
    return { success: true };
  }

  @Get('facebook')
  facebookVerify(@Query() query: any) {
    if (query['hub.mode'] === 'subscribe' && query['hub.verify_token'] === this.config.get<string>('facebook.verifyToken')) {
      return query['hub.challenge'];
    }
    throw new BadRequestException('Invalid verify token');
  }

  @Post('facebook')
  async facebook(@Body() body: any, @Req() req: Request) {
    const sig = (req.headers['x-hub-signature-256'] as string)?.replace('sha256=', '');
    if (!verifyHmacSha256(Buffer.from((req as any).rawBody!).toString('utf8'), this.config.get<string>('facebook.appSecret')!, sig)) {
      throw new BadRequestException('Invalid Facebook signature');
    }
    if (body.object !== 'page') return { success: true };

    for (const entry of body.entry || []) {
      for (const event of entry.messaging || []) {
        if (!event.message?.text) continue;
        const psid = event.sender.id;
        const text = event.message.text;

        this.chat.incomingMessage(psid, 'facebook', text).then(({ conversation }) => {
          if (conversation.status === 'bot') {
            this.bot.handleMessage(conversation.id, text);
          }
        });
      }
    }
    return { success: true };
  }
}
