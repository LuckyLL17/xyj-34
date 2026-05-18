export type AgentStatus = 'online' | 'offline' | 'busy';

export interface Agent {
  id: string;
  name: string;
  avatar?: string;
  status: AgentStatus;
  maxConversations: number;
  currentConversations: number;
  createdAt: Date;
}

export interface User {
  id: string;
  name: string;
  avatar?: string;
  visitorId?: string;
}
