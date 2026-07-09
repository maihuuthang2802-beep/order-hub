import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('messages')
export class Message {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column() conversationId: string;
  @Column() direction: 'inbound' | 'outbound';
  @Column() sender: 'customer' | 'bot' | 'agent';
  @Column('text') content: string;
  @Column({ type: 'jsonb', nullable: true }) metadata: Record<string, any>;
  @CreateDateColumn() sentAt: Date;
}
