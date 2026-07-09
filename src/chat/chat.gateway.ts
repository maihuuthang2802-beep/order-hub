import { WebSocketGateway, WebSocketServer, OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import * as jwt from 'jsonwebtoken';

@WebSocketGateway({ cors: { origin: '*' }, namespace: '/chat' })
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: Server;

  handleConnection(client: Socket) {
    const token = client.handshake.auth?.token || client.handshake.query?.token as string;
    if (!token) { client.disconnect(); return; }
    try {
      const secret = process.env.JWT_SECRET || 'dev_secret';
      jwt.verify(token, secret);
    } catch {
      client.disconnect();
    }
  }

  handleDisconnect(_client: Socket) {}

  pushNewMessage(conversationId: string, message: any) {
    this.server.emit('new_message', { conversationId, message });
  }

  pushConversationUpdate(conversation: any) {
    this.server.emit('conversation_update', conversation);
  }
}
