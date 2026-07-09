import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Shipment } from './entities/shipment.entity';
import { ShippingService } from './shipping.service';
import { ShippingController } from './shipping.controller';
import { GhnProvider } from './providers/ghn.provider';
import { GhtkProvider } from './providers/ghtk.provider';
import { JntProvider } from './providers/jnt.provider';
import { OrdersModule } from '../orders/orders.module';

@Module({
  imports: [TypeOrmModule.forFeature([Shipment]), OrdersModule],
  providers: [ShippingService, GhnProvider, GhtkProvider, JntProvider],
  controllers: [ShippingController],
  exports: [ShippingService],
})
export class ShippingModule {}
