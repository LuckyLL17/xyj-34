export type EvaluationRating = 1 | 2 | 3 | 4 | 5;

export interface Evaluation {
  id: string;
  conversationId: string;
  userId: string;
  agentId: string;
  rating: EvaluationRating;
  comment?: string;
  createdAt: Date;
  invitedAt: Date;
}

export interface EvaluationInvite {
  id: string;
  conversationId: string;
  agentId: string;
  userId: string;
  status: 'pending' | 'accepted' | 'declined';
  createdAt: Date;
}
