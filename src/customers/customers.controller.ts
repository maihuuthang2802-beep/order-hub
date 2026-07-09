import { Controller, Get, Patch, Param, Body, UseGuards } from '@nestjs/common';
import { CustomersService } from './customers.service';
import { JwtAuthGuard } from '../common/guards/jwt.guard';
import { Customer } from './entities/customer.entity';

@Controller('customers')
@UseGuards(JwtAuthGuard)
export class CustomersController {
  constructor(private service: CustomersService) {}

  @Get(':phone')
  findOne(@Param('phone') phone: string) {
    return this.service.findByPhone(phone);
  }

  @Patch(':phone')
  update(@Param('phone') phone: string, @Body() body: Partial<Customer>) {
    return this.service.upsertByPhone(phone, body);
  }
}
