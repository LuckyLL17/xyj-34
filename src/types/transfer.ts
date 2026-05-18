export type TransferStatus = 'pending' | 'accepted' | 'rejected' | 'cancelled';

export interface TransferRequest {
  id: string;
  conversationId: string;
  fromAgentId: string;
  fromAgentName: string;
  toAgentId: string;
  toAgentName: string;
  status: TransferStatus;
  reason?: string;
  createdAt: Date;
  respondedAt?: Date;
}
