import { chatService } from '../chatService';
import { dataStore } from '../dataStore';
import { webSocketService } from '../webSocketService';
import type { Agent, User, Conversation, Message } from '@/types';

jest.mock('../dataStore');
jest.mock('../webSocketService');
jest.mock('@/utils', () => ({
  generateId: jest.fn(() => 'mock-id-123'),
}));

describe('chatService', () => {
  const mockAgent: Agent = {
    id: 'agent-1',
    name: 'Test Agent',
    avatar: 'avatar.png',
    status: 'online',
    maxConversations: 3,
    currentConversations: 0,
    createdAt: new Date(),
  };

  const mockUser: User = {
    id: 'user-1',
    name: 'Test User',
    avatar: 'user-avatar.png',
  };

  const mockConversation: Conversation = {
    id: 'conv-1',
    userId: 'user-1',
    userName: 'Test User',
    userAvatar: 'user-avatar.png',
    agentId: 'agent-1',
    agentName: 'Test Agent',
    agentAvatar: 'avatar.png',
    status: 'active',
    startedAt: new Date(),
    unreadCount: 0,
  };

  const mockMessage: Message = {
    id: 'msg-1',
    conversationId: 'conv-1',
    senderId: 'user-1',
    senderName: 'Test User',
    senderType: 'user',
    content: 'Hello',
    type: 'text',
    timestamp: new Date(),
    isRead: false,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('createConversation', () => {
    it('should create a new conversation successfully', async () => {
      (dataStore.createConversation as jest.Mock).mockImplementation(() => {});
      (dataStore.addMessage as jest.Mock).mockImplementation(() => {});
      (webSocketService.emit as jest.Mock).mockImplementation(() => {});
      (webSocketService.sendMessage as jest.Mock).mockImplementation(() => {});

      const result = await chatService.createConversation(mockUser, mockAgent);

      expect(result).toBeDefined();
      expect(result.userId).toBe(mockUser.id);
      expect(result.agentId).toBe(mockAgent.id);
      expect(result.status).toBe('active');
      expect(dataStore.createConversation).toHaveBeenCalled();
      expect(dataStore.addMessage).toHaveBeenCalled();
      expect(webSocketService.emit).toHaveBeenCalledWith('conversation_created', expect.any(Object));
      expect(webSocketService.sendMessage).toHaveBeenCalled();
    });
  });

  describe('sendMessage', () => {
    it('should send a message successfully', async () => {
      (dataStore.getConversation as jest.Mock).mockReturnValue(mockConversation);
      (dataStore.addMessage as jest.Mock).mockImplementation(() => {});
      (webSocketService.sendMessage as jest.Mock).mockImplementation(() => {});

      const result = await chatService.sendMessage(
        'conv-1',
        'user-1',
        'Test User',
        'user',
        'Hello World'
      );

      expect(result).toBeDefined();
      expect(result.conversationId).toBe('conv-1');
      expect(result.content).toBe('Hello World');
      expect(result.senderType).toBe('user');
      expect(dataStore.addMessage).toHaveBeenCalled();
      expect(webSocketService.sendMessage).toHaveBeenCalled();
    });

    it('should throw error if conversation not found', async () => {
      (dataStore.getConversation as jest.Mock).mockReturnValue(undefined);

      await expect(
        chatService.sendMessage(
          'non-existent',
          'user-1',
          'Test User',
          'user',
          'Hello'
        )
      ).rejects.toThrow('Conversation not found');
    });

    it('should throw error if conversation is not active', async () => {
      const endedConversation = { ...mockConversation, status: 'ended' as const };
      (dataStore.getConversation as jest.Mock).mockReturnValue(endedConversation);

      await expect(
        chatService.sendMessage(
          'conv-1',
          'user-1',
          'Test User',
          'user',
          'Hello'
        )
      ).rejects.toThrow('Conversation is not active');
    });

    it('should send message with custom message type', async () => {
      (dataStore.getConversation as jest.Mock).mockReturnValue(mockConversation);
      (dataStore.addMessage as jest.Mock).mockImplementation(() => {});
      (webSocketService.sendMessage as jest.Mock).mockImplementation(() => {});

      const result = await chatService.sendMessage(
        'conv-1',
        'user-1',
        'Test User',
        'user',
        'Quick reply',
        'quick_reply'
      );

      expect(result.type).toBe('quick_reply');
    });
  });

  describe('endConversation', () => {
    it('should end conversation by user', async () => {
      (dataStore.getConversation as jest.Mock).mockReturnValue(mockConversation);
      (dataStore.updateConversation as jest.Mock).mockImplementation(() => {});
      (dataStore.addMessage as jest.Mock).mockImplementation(() => {});
      (webSocketService.emit as jest.Mock).mockImplementation(() => {});
      (webSocketService.sendMessage as jest.Mock).mockImplementation(() => {});

      await chatService.endConversation('conv-1', 'user');

      expect(dataStore.updateConversation).toHaveBeenCalledWith('conv-1', {
        status: 'ended',
        endedAt: expect.any(Date),
      });
      expect(dataStore.addMessage).toHaveBeenCalled();
      expect(webSocketService.emit).toHaveBeenCalledWith('conversation_ended', {
        conversationId: 'conv-1',
        endedBy: 'user',
      });
    });

    it('should end conversation by agent', async () => {
      (dataStore.getConversation as jest.Mock).mockReturnValue(mockConversation);
      (dataStore.updateConversation as jest.Mock).mockImplementation(() => {});
      (dataStore.addMessage as jest.Mock).mockImplementation(() => {});
      (webSocketService.emit as jest.Mock).mockImplementation(() => {});
      (webSocketService.sendMessage as jest.Mock).mockImplementation(() => {});

      await chatService.endConversation('conv-1', 'agent');

      expect(webSocketService.emit).toHaveBeenCalledWith('conversation_ended', {
        conversationId: 'conv-1',
        endedBy: 'agent',
      });
    });

    it('should throw error if conversation not found', async () => {
      (dataStore.getConversation as jest.Mock).mockReturnValue(undefined);

      await expect(
        chatService.endConversation('non-existent', 'user')
      ).rejects.toThrow('Conversation not found');
    });
  });

  describe('getConversation', () => {
    it('should return conversation by id', () => {
      (dataStore.getConversation as jest.Mock).mockReturnValue(mockConversation);

      const result = chatService.getConversation('conv-1');

      expect(result).toEqual(mockConversation);
      expect(dataStore.getConversation).toHaveBeenCalledWith('conv-1');
    });

    it('should return undefined if conversation not found', () => {
      (dataStore.getConversation as jest.Mock).mockReturnValue(undefined);

      const result = chatService.getConversation('non-existent');

      expect(result).toBeUndefined();
    });
  });

  describe('getMessages', () => {
    it('should return messages for conversation', () => {
      const messages: Message[] = [mockMessage];
      (dataStore.getMessages as jest.Mock).mockReturnValue(messages);

      const result = chatService.getMessages('conv-1');

      expect(result).toEqual(messages);
      expect(dataStore.getMessages).toHaveBeenCalledWith('conv-1');
    });

    it('should return empty array if no messages', () => {
      (dataStore.getMessages as jest.Mock).mockReturnValue([]);

      const result = chatService.getMessages('conv-1');

      expect(result).toEqual([]);
    });
  });

  describe('getAgentConversations', () => {
    it('should return active conversations for agent sorted by last message', () => {
      const conv1 = {
        ...mockConversation,
        id: 'conv-1',
        lastMessage: { content: 'Hello', timestamp: new Date('2024-01-15T12:00:00'), senderType: 'user' as const },
      };
      const conv2 = {
        ...mockConversation,
        id: 'conv-2',
        lastMessage: { content: 'Hi', timestamp: new Date('2024-01-15T12:30:00'), senderType: 'agent' as const },
      };
      const endedConv = { ...mockConversation, id: 'conv-3', status: 'ended' as const };

      (dataStore.getConversationsByAgent as jest.Mock).mockReturnValue([conv1, conv2, endedConv]);

      const result = chatService.getAgentConversations('agent-1');

      expect(result).toHaveLength(2);
      expect(result[0].id).toBe('conv-2');
      expect(result[1].id).toBe('conv-1');
      expect(result.every(c => c.status === 'active')).toBe(true);
    });

    it('should handle conversations without lastMessage', () => {
      const conv1 = { ...mockConversation, id: 'conv-1' };
      const conv2 = {
        ...mockConversation,
        id: 'conv-2',
        lastMessage: { content: 'Hi', timestamp: new Date(), senderType: 'user' as const },
      };

      (dataStore.getConversationsByAgent as jest.Mock).mockReturnValue([conv1, conv2]);

      const result = chatService.getAgentConversations('agent-1');

      expect(result).toHaveLength(2);
      expect(result[0].id).toBe('conv-2');
    });
  });

  describe('getEndedConversations', () => {
    it('should return ended conversations sorted by endedAt', () => {
      const conv1 = {
        ...mockConversation,
        id: 'conv-1',
        status: 'ended' as const,
        endedAt: new Date('2024-01-15T12:00:00'),
      };
      const conv2 = {
        ...mockConversation,
        id: 'conv-2',
        status: 'ended' as const,
        endedAt: new Date('2024-01-15T12:30:00'),
      };

      (dataStore.getConversationsByStatus as jest.Mock).mockReturnValue([conv1, conv2]);

      const result = chatService.getEndedConversations();

      expect(result).toHaveLength(2);
      expect(result[0].id).toBe('conv-2');
      expect(result[1].id).toBe('conv-1');
    });

    it('should handle conversations without endedAt', () => {
      const conv1 = { ...mockConversation, id: 'conv-1', status: 'ended' as const };
      const conv2 = {
        ...mockConversation,
        id: 'conv-2',
        status: 'ended' as const,
        endedAt: new Date(),
      };

      (dataStore.getConversationsByStatus as jest.Mock).mockReturnValue([conv1, conv2]);

      const result = chatService.getEndedConversations();

      expect(result).toHaveLength(2);
      expect(result[0].id).toBe('conv-2');
    });
  });

  describe('markAsRead', () => {
    it('should mark messages as read for conversation', () => {
      (dataStore.markMessagesAsRead as jest.Mock).mockImplementation(() => {});

      chatService.markAsRead('conv-1');

      expect(dataStore.markMessagesAsRead).toHaveBeenCalledWith('conv-1');
    });
  });
});
