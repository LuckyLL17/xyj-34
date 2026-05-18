import { Conversation, Message, Agent, User, ConversationStatus, AgentStatus } from '@/types';
import { generateId } from '@/utils';
import { dataStore } from './dataStore';
import { webSocketService } from './webSocketService';

class ChatService {
  async createConversation(
    user: User, 
    agent: Agent
  ): Promise<Conversation> {
    const conversation: Conversation = {
      id: generateId(),
      userId: user.id,
      userName: user.name,
      userAvatar: user.avatar,
      agentId: agent.id,
      agentName: agent.name,
      agentAvatar: agent.avatar,
      status: 'active',
      startedAt: new Date(),
      unreadCount: 0
    };

    dataStore.createConversation(conversation);

    const systemMessage: Message = {
      id: generateId(),
      conversationId: conversation.id,
      senderId: 'system',
      senderName: '系统',
      senderType: 'system',
      content: `客服 ${agent.name} 已接入，开始为您服务。`,
      type: 'system',
      timestamp: new Date(),
      isRead: true
    };
    dataStore.addMessage(systemMessage);

    webSocketService.emit('conversation_created', conversation);
    webSocketService.sendMessage(systemMessage);

    return conversation;
  }

  async sendMessage(
    conversationId: string,
    senderId: string,
    senderName: string,
    senderType: 'user' | 'agent',
    content: string,
    messageType: Message['type'] = 'text'
  ): Promise<Message> {
    const conversation = dataStore.getConversation(conversationId);
    if (!conversation) {
      throw new Error('Conversation not found');
    }

    if (conversation.status !== 'active') {
      throw new Error('Conversation is not active');
    }

    const message: Message = {
      id: generateId(),
      conversationId,
      senderId,
      senderName,
      senderType,
      content,
      type: messageType,
      timestamp: new Date(),
      isRead: false
    };

    dataStore.addMessage(message);
    webSocketService.sendMessage(message);

    return message;
  }

  async endConversation(
    conversationId: string,
    endedBy: 'user' | 'agent'
  ): Promise<void> {
    const conversation = dataStore.getConversation(conversationId);
    if (!conversation) {
      throw new Error('Conversation not found');
    }

    dataStore.updateConversation(conversationId, {
      status: 'ended',
      endedAt: new Date()
    });

    const systemMessage: Message = {
      id: generateId(),
      conversationId,
      senderId: 'system',
      senderName: '系统',
      senderType: 'system',
      content: endedBy === 'user' 
        ? '用户已结束对话。' 
        : '客服已结束对话。',
      type: 'system',
      timestamp: new Date(),
      isRead: true
    };
    dataStore.addMessage(systemMessage);

    webSocketService.emit('conversation_ended', {
      conversationId,
      endedBy
    });
    webSocketService.sendMessage(systemMessage);
  }

  getConversation(conversationId: string): Conversation | undefined {
    return dataStore.getConversation(conversationId);
  }

  getMessages(conversationId: string): Message[] {
    return dataStore.getMessages(conversationId);
  }

  getAgentConversations(agentId: string): Conversation[] {
    return dataStore.getConversationsByAgent(agentId)
      .filter(conv => conv.status === 'active')
      .sort((a, b) => {
        if (!a.lastMessage) return 1;
        if (!b.lastMessage) return -1;
        return b.lastMessage.timestamp.getTime() - a.lastMessage.timestamp.getTime();
      });
  }

  getEndedConversations(): Conversation[] {
    return dataStore.getConversationsByStatus('ended')
      .sort((a, b) => {
        if (!a.endedAt) return 1;
        if (!b.endedAt) return -1;
        return b.endedAt.getTime() - a.endedAt.getTime();
      });
  }

  markAsRead(conversationId: string): void {
    dataStore.markMessagesAsRead(conversationId);
  }
}

export const chatService = new ChatService();
