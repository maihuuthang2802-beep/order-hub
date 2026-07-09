import { Controller, Post, Get, Body, Query, Req, BadRequestException } from '@nestjs/common';
import type { Request } from 'express';
import { PaymentsService } from '../payments/payments.service';
import { OrdersService } from '../orders/orders.service';
import { ShippingService } from '../shipping/shipping.service';
import { verifyHmacSha256 } from '../common/utils/signature.util';
import { ConfigService } from '@nestjs/config';

@Controller('webhooks')
export class WebhooksController {
  constructor(
    private payments: PaymentsService,
    private orders: OrdersService,
    private shipping: ShippingService,
    private config: ConfigService,
  ) {}

  @Post('vnpay')
  async vnpay(@Query() query: Record<string, string>) {
    if (!this.payments.verifyVnpay(query)) throw new BadRequestException('Invalid VNPay signature');
    const orderId = query['vnp_TxnRef'];
    const isPaid = query['vnp_ResponseCode'] === '00';
    await this.payments.recordPayment(orderId, 'vnpay', isPaid ? 'paid' : 'failed', query['vnp_TransactionNo'], Number(query['vnp_Amount']) / 100, query);
    if (isPaid) await this.orders.updateStatus(orderId, 'confirmed');
    return { RspCode: '00', Message: 'Confirm Success' };
  }

  @Post('momo')
  async momo(@Body() body: Record<string, any>) {
    if (!this.payments.verifyMomo(body)) throw new BadRequestException('Invalid MoMo signature');
    const orderId = body.orderId;
    const isPaid = body.resultCode === 0;
    await this.payments.recordPayment(orderId, 'momo', isPaid ? 'paid' : 'failed', body.transId, body.amount, body);
    if (isPaid) await this.orders.updateStatus(orderId, 'confirmed');
    return { status: 200 };
  }

  @Post('ghn')
  async ghn(@Body() body: any, @Req() req: Request) {
    const sig = req.headers['x-ghn-signature'] as string;
    if (!verifyHmacSha256(JSON.stringify(body), this.config.get<string>('ghn.token')!, sig)) {
      throw new BadRequestException('Invalid GHN signature');
    }
    return { success: true };
  }

  @Post('ghtk')
  async ghtk(@Body() body: any) {
    return { success: true };
  }

  @Post('jnt')
  async jnt(@Body() body: any) {
    return { success: true };
  }
}
