import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn, Check } from 'typeorm';
import { Product } from './product.entity';

@Entity('variants')
@Check(`"stock_qty" >= 0`)
export class Variant {
  @PrimaryGeneratedColumn('uuid') id: string;
  @ManyToOne(() => Product, p => p.variants) product: Product;
  @Column() productId: string;
  @Column({ unique: true }) sku: string;
  @Column({ nullable: true }) size: string;
  @Column({ nullable: true }) color: string;
  @Column('decimal', { precision: 12, scale: 2 }) price: number;
  @Column({ default: 0 }) stockQty: number;
  @Column({ default: 0 }) reservedQty: number;
  @CreateDateColumn() createdAt: Date;
  @UpdateDateColumn() updatedAt: Date;
}
