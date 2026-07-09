import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('payments')
export class Payment {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column() orderId: string;
  @Column() method: 'cod' | 'vnpay' | 'momo';
  @Column({ default: 'pending' }) status: 'pending' | 'paid' | 'failed' | 'refunded';
  @Column({ nullable: true }) providerRef: string;
  @Column('decimal', { precision: 14, scale: 2 }) amount: number;
  @Column({ type: 'jsonb', nullable: true }) rawResponse: Record<string, any>;
  @CreateDateColumn() createdAt: Date;
}
