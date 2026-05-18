export interface QueueItem {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  position: number;
  joinedAt: Date;
  estimatedWaitTime?: number;
}
