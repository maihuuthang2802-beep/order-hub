import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Conversation } from './entities/conversation.entity';
import { Message } from './entities/message.entity';

@Injectable()
export class ChatService {
  constructor(
    @InjectRepository(Conversation) private convRepo: Repository<Conversation>,
    @InjectRepository(Message) private msgRepo: Repository<Message>,
  ) {}

  async incomingMessage(channelConversationId: string, channel: 'facebook' | 'zalo' | 'instagram', content: string, customerId?: string): Promise<{ conversation: Conversation; message: Message }> {
    let conversation = await this.convRepo.findOne({ where: { channelConversationId, channel } });
    if (!conversation) {
      conversation = this.convRepo.create({ channel, channelConversationId, customerId, status: 'bot' });
    }
    conversation.lastMessageAt = new Date();
    await this.convRepo.save(conversation);

    const message = this.msgRepo.create({
      conversationId: conversation.id,
      direction: 'inbound',
      sender: 'customer',
      content,
    });
    await this.msgRepo.save(message);
    return { conversation, message };
  }

  async sendReply(conversationId: string, content: string, sender: 'bot' | 'agent'): Promise<Message> {
    const message = this.msgRepo.create({ conversationId, direction: 'outbound', sender, content });
    return this.msgRepo.save(message);
  }

  async getConversations(status?: string): Promise<Conversation[]> {
    const where: any = {};
    if (status) where.status = status;
    return this.convRepo.find({ where, order: { lastMessageAt: 'DESC' } });
  }

  async getMessages(conversationId: string): Promise<Message[]> {
    return this.msgRepo.find({ where: { conversationId }, order: { sentAt: 'ASC' } });
  }

  async escalate(conversationId: string): Promise<Conversation> {
    const conv = await this.convRepo.findOne({ where: { id: conversationId } });
    if (!conv) throw new Error('Conversation not found');
    conv.status = 'escalated';
    return this.convRepo.save(conv);
  }
}
