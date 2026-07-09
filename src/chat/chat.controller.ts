import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ChatService } from './chat.service';
import { JwtAuthGuard } from '../common/guards/jwt.guard';

@Controller('conversations')
@UseGuards(JwtAuthGuard)
export class ChatController {
  constructor(private service: ChatService) {}

  @Get()
  list(@Query('status') status?: string) { return this.service.getConversations(status); }

  @Get(':id/messages')
  messages(@Param('id') id: string) { return this.service.getMessages(id); }
}
