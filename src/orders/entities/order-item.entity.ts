import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from 'typeorm';
import { Order } from './order.entity';
import { Variant } from '../../products/entities/variant.entity';

@Entity('order_items')
export class OrderItem {
  @PrimaryGeneratedColumn('uuid') id: string;
  @ManyToOne(() => Order, o => o.items) order: Order;
  @Column() orderId: string;
  @ManyToOne(() => Variant) variant: Variant;
  @Column() variantId: string;
  @Column() qty: number;
  @Column('decimal', { precision: 12, scale: 2 }) price: number;  // snapshot price
  @CreateDateColumn() createdAt: Date;
}
