import { Entity, PrimaryGeneratedColumn, Column, OneToMany, ManyToOne, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { OrderItem } from './order-item.entity';
import { Customer } from '../../customers/entities/customer.entity';

export type OrderChannel = 'web' | 'facebook' | 'shopee' | 'lazada' | 'tiktok' | 'manual';
export type OrderStatus = 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded';
export type PaymentMethod = 'cod' | 'vnpay' | 'momo';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';

@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column() channel: OrderChannel;
  @ManyToOne(() => Customer) customer: Customer;
  @Column() customerId: string;
  @Column({ default: 'pending' }) status: OrderStatus;
  @Column({ type: 'jsonb' }) shippingAddress: Record<string, any>;
  @Column('decimal', { precision: 14, scale: 2, default: 0 }) subtotal: number;
  @Column('decimal', { precision: 14, scale: 2, default: 0 }) shippingFee: number;
  @Column('decimal', { precision: 14, scale: 2, default: 0 }) discount: number;
  @Column('decimal', { precision: 14, scale: 2, default: 0 }) total: number;
  @Column() paymentMethod: PaymentMethod;
  @Column({ default: 'pending' }) paymentStatus: PaymentStatus;
  @Column({ type: 'text', nullable: true }) notes: string;
  @Column({ unique: true }) idempotencyKey: string;
  @Column({ nullable: true }) chatwootConversationId: string;
  @OneToMany(() => OrderItem, i => i.order, { cascade: true }) items: OrderItem[];
  @CreateDateColumn() createdAt: Date;
  @UpdateDateColumn() updatedAt: Date;
}
