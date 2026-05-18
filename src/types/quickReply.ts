export interface QuickReply {
  id: string;
  title: string;
  content: string;
  category?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface QuickReplyCategory {
  id: string;
  name: string;
  quickReplies: QuickReply[];
}
