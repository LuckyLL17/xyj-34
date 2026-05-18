export type MessageType = 'text' | 'system' | 'transfer' | 'evaluation' | 'quick_reply';

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderType: 'user' | 'agent' | 'system';
  content: string;
  type: MessageType;
  timestamp: Date;
  isRead: boolean;
}

export interface SystemMessage extends Message {
  type: 'system';
  systemType: 'join' | 'leave' | 'transfer_start' | 'transfer_accept' | 'transfer_reject' | 'end' | 'evaluation_start';
}
