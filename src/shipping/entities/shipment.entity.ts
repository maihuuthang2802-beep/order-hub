import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('shipments')
export class Shipment {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column() orderId: string;
  @Column() provider: 'ghn' | 'ghtk' | 'jnt';
  @Column({ nullable: true }) trackingCode: string;
  @Column({ default: 'created' }) status: string;
  @Column('decimal', { precision: 10, scale: 2, default: 0 }) fee: number;
  @Column({ nullable: true }) estimatedDate: Date;
  @Column({ nullable: true }) labelUrl: string;
  @Column({ type: 'jsonb', nullable: true }) rawResponse: Record<string, any>;
  @CreateDateColumn() createdAt: Date;
  @UpdateDateColumn() updatedAt: Date;
}
