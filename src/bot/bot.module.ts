import { Module } from '@nestjs/common';
import { BotService } from './bot.service';
import { ProductsModule } from '../products/products.module';
import { OrdersModule } from '../orders/orders.module';
import { ShippingModule } from '../shipping/shipping.module';
import { ChatModule } from '../chat/chat.module';

@Module({
  imports: [ProductsModule, OrdersModule, ShippingModule, ChatModule],
  providers: [BotService],
  exports: [BotService],
})
export class BotModule {}
