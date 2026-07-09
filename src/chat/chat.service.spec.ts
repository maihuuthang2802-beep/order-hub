import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ChatService } from './chat.service';
import { Conversation } from './entities/conversation.entity';
import { Message } from './entities/message.entity';

describe('ChatService', () => {
  let service: ChatService;
  const convRepo = { findOne: jest.fn(), save: jest.fn(), create: jest.fn(), find: jest.fn() };
  const msgRepo = { save: jest.fn(), create: jest.fn(), find: jest.fn() };

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        ChatService,
        { provide: getRepositoryToken(Conversation), useValue: convRepo },
        { provide: getRepositoryToken(Message), useValue: msgRepo },
      ],
    }).compile();
    service = module.get(ChatService);
    jest.clearAllMocks();
  });

  it('incomingMessage creates conversation if not exists', async () => {
    convRepo.findOne.mockResolvedValue(null);
    convRepo.create.mockReturnValue({ id: 'conv-1', channelConversationId: 'psid-123', status: 'bot' });
    convRepo.save.mockResolvedValue({ id: 'conv-1' });
    msgRepo.create.mockReturnValue({ id: 'msg-1' });
    msgRepo.save.mockResolvedValue({ id: 'msg-1' });
    const result = await service.incomingMessage('psid-123', 'facebook', 'Xin chào');
    expect(convRepo.create).toHaveBeenCalled();
  });

  it('incomingMessage reuses existing conversation', async () => {
    const existing = { id: 'conv-1', channelConversationId: 'psid-123', status: 'bot' };
    convRepo.findOne.mockResolvedValue(existing);
    convRepo.save.mockResolvedValue(existing);
    msgRepo.create.mockReturnValue({});
    msgRepo.save.mockResolvedValue({});
    await service.incomingMessage('psid-123', 'facebook', 'Hello');
    expect(convRepo.create).not.toHaveBeenCalled();
  });
});
