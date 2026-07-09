import { WebSocketGateway, WebSocketServer, OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({ cors: { origin: '*' }, namespace: '/chat' })
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: Server;

  handleConnection(client: Socket) {}

  handleDisconnect(_client: Socket) {}

  pushNewMessage(conversationId: string, message: any) {
    this.server.emit('new_message', { conversationId, message });
  }

  pushConversationUpdate(conversation: any) {
    this.server.emit('conversation_update', conversation);
  }
}
