import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('conversations')
export class Conversation {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column() channel: 'facebook' | 'zalo' | 'instagram';
  @Column() channelConversationId: string;
  @Column({ nullable: true }) customerId: string;
  @Column({ default: 'bot' }) status: 'bot' | 'open' | 'resolved' | 'escalated';
  @Column({ nullable: true }) assignedAgent: string;
  @Column({ nullable: true }) lastMessageAt: Date;
  @CreateDateColumn() createdAt: Date;
  @UpdateDateColumn() updatedAt: Date;
}
