import { Controller, Get, Post, Param, Body } from '@nestjs/common';
import { ShippingService } from './shipping.service';

@Controller('orders/:id')
export class ShippingController {
  constructor(private service: ShippingService) {}

  @Post('ship/estimate')
  estimate(@Param('id') id: string) { return this.service.estimate(id); }

  @Post('ship')
  create(@Param('id') id: string, @Body('provider') provider: 'ghn' | 'ghtk' | 'jnt') {
    return this.service.createShipment(id, provider);
  }

  @Get('shipment')
  get(@Param('id') id: string) { return this.service.getShipment(id); }
}
