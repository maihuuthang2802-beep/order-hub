import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Payment } from './entities/payment.entity';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(Payment) private repo: Repository<Payment>,
    private config: ConfigService,
  ) {}

  verifyVnpay(query: Record<string, string>): boolean {
    const secureHash = query['vnp_SecureHash'];
    const params = { ...query };
    delete params['vnp_SecureHash'];
    delete params['vnp_SecureHashType'];
    const sortedParams = Object.keys(params).sort().map(k => `${k}=${params[k]}`).join('&');
    const hash = crypto.createHmac('sha512', this.config.get<string>('vnpay.hashSecret')!).update(sortedParams).digest('hex');
    return hash === secureHash;
  }

  verifyMomo(body: Record<string, any>): boolean {
    const { signature, ...rest } = body;
    const rawHash = Object.entries(rest).sort().map(([k, v]) => `${k}=${v}`).join('&');
    const expected = crypto.createHmac('sha256', this.config.get<string>('momo.secretKey')!).update(rawHash).digest('hex');
    return expected === signature;
  }

  async recordPayment(orderId: string, method: 'vnpay' | 'momo', status: 'paid' | 'failed', providerRef: string, amount: number, raw: any): Promise<Payment> {
    const payment = this.repo.create({ orderId, method, status, providerRef, amount, rawResponse: raw });
    return this.repo.save(payment);
  }
}
