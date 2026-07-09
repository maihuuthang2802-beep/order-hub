import { Module } from '@nestjs/common';
import { WebhooksController } from './webhooks.controller';
import { PaymentsModule } from '../payments/payments.module';
import { OrdersModule } from '../orders/orders.module';
import { ShippingModule } from '../shipping/shipping.module';
import { BotModule } from '../bot/bot.module';
import { ChatModule } from '../chat/chat.module';

@Module({
  imports: [PaymentsModule, OrdersModule, ShippingModule, BotModule, ChatModule],
  controllers: [WebhooksController],
})
export class WebhooksModule {}
