import { Module } from '@nestjs/common';
import { WebhooksController } from './webhooks.controller';
import { PaymentsModule } from '../payments/payments.module';
import { OrdersModule } from '../orders/orders.module';
import { ShippingModule } from '../shipping/shipping.module';

@Module({
  imports: [PaymentsModule, OrdersModule, ShippingModule],
  controllers: [WebhooksController],
})
export class WebhooksModule {}
