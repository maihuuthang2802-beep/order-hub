import { Controller, Get, Post, Patch, Param, Body, Query } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';

@Controller('orders')
export class OrdersController {
  constructor(private service: OrdersService) {}

  @Post()
  create(@Body() dto: CreateOrderDto) { return this.service.create(dto); }

  @Get(':id')
  findOne(@Param('id') id: string) { return this.service.findById(id); }

  @Get()
  findByPhone(@Query('phone') phone: string) { return this.service.findByPhone(phone); }

  @Patch(':id/status')
  updateStatus(@Param('id') id: string, @Body('status') status: string) {
    return this.service.updateStatus(id, status);
  }

  @Post(':id/cancel')
  cancel(@Param('id') id: string) { return this.service.cancel(id); }
}
