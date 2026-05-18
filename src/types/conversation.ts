export type ConversationStatus = 'active' | 'ended' | 'transferring';

export interface Conversation {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  agentId: string;
  agentName: string;
  agentAvatar?: string;
  status: ConversationStatus;
  startedAt: Date;
  endedAt?: Date;
  lastMessage?: {
    content: string;
    timestamp: Date;
    senderType: 'user' | 'agent' | 'system';
  };
  unreadCount: number;
  evaluationId?: string;
}
