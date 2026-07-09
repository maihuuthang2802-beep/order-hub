import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('customers')
export class Customer {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ unique: true }) phone: string;
  @Column({ nullable: true }) name: string;
  @Column({ type: 'jsonb', nullable: true }) defaultAddress: Record<string, any>;
  @Column({ default: 0 }) totalOrders: number;
  @Column('decimal', { precision: 14, scale: 2, default: 0 }) totalSpent: number;
  @Column({ nullable: true }) lastOrderAt: Date;
  @Column('text', { array: true, default: [] }) tags: string[];
  @Column({ type: 'text', nullable: true }) notes: string;
  @Column({ nullable: true }) chaotwootContactId: string;
  @CreateDateColumn() createdAt: Date;
  @UpdateDateColumn() updatedAt: Date;
}
