import { Entity, PrimaryGeneratedColumn, Column, OneToMany, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Variant } from './variant.entity';

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column({ unique: true }) slug: string;
  @Column() name: string;
  @Column({ type: 'text', nullable: true }) description: string;
  @Column({ nullable: true }) category: string;
  @Column('text', { array: true, default: [] }) images: string[];
  @Column({ default: 'active' }) status: 'active' | 'hidden' | 'deleted';
  @OneToMany(() => Variant, v => v.product, { cascade: true }) variants: Variant[];
  @CreateDateColumn() createdAt: Date;
  @UpdateDateColumn() updatedAt: Date;
}
