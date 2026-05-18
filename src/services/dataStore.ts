import { 
  Agent, 
  User, 
  Conversation, 
  Message, 
  Evaluation, 
  QuickReply, 
  QueueItem, 
  TransferRequest,
  AgentStatus,
  ConversationStatus
} from '@/types';
import { sharedDataStore } from './sharedDataStore';

class DataStore {
  constructor() {}

  // 客服相关方法
  getAgents(): Agent[] {
    return sharedDataStore.getAgents();
  }

  getAgent(id: string): Agent | undefined {
    return sharedDataStore.getAgent(id);
  }

  getAgentsByStatus(status: AgentStatus): Agent[] {
    return sharedDataStore.getAgentsByStatus(status);
  }

  updateAgentStatus(id: string, status: AgentStatus): void {
    sharedDataStore.updateAgentStatus(id, status);
  }

  updateAgent(id: string, updates: Partial<Agent>): void {
    sharedDataStore.updateAgent(id, updates);
  }

  addAgent(agent: Agent): void {
    sharedDataStore.addAgent(agent);
  }

  deleteAgent(id: string): void {
    sharedDataStore.deleteAgent(id);
  }

  // 用户相关方法
  getUsers(): User[] {
    return sharedDataStore.getUsers();
  }

  getUser(id: string): User | undefined {
    return sharedDataStore.getUser(id);
  }

  createUser(user: User): void {
    sharedDataStore.createUser(user);
  }

  updateUser(id: string, updates: Partial<User>): void {
    sharedDataStore.updateUser(id, updates);
  }

  deleteUser(id: string): void {
    sharedDataStore.deleteUser(id);
  }

  // 会话相关方法
  getConversations(): Conversation[] {
    return sharedDataStore.getConversations();
  }

  getConversation(id: string): Conversation | undefined {
    return sharedDataStore.getConversation(id);
  }

  getConversationsByAgent(agentId: string): Conversation[] {
    return sharedDataStore.getConversationsByAgent(agentId);
  }

  getConversationsByStatus(status: ConversationStatus): Conversation[] {
    return sharedDataStore.getConversationsByStatus(status);
  }

  createConversation(conversation: Conversation): void {
    sharedDataStore.createConversation(conversation);
  }

  updateConversation(id: string, updates: Partial<Conversation>): void {
    sharedDataStore.updateConversation(id, updates);
  }

  // 消息相关方法
  getMessages(conversationId: string): Message[] {
    return sharedDataStore.getMessages(conversationId);
  }

  addMessage(message: Message): void {
    sharedDataStore.addMessage(message);
  }

  markMessagesAsRead(conversationId: string): void {
    sharedDataStore.markMessagesAsRead(conversationId);
  }

  // 评价相关方法
  getEvaluations(): Evaluation[] {
    return sharedDataStore.getEvaluations();
  }

  getEvaluation(id: string): Evaluation | undefined {
    return sharedDataStore.getEvaluation(id);
  }

  getEvaluationByConversation(conversationId: string): Evaluation | undefined {
    return sharedDataStore.getEvaluationByConversation(conversationId);
  }

  createEvaluation(evaluation: Evaluation): void {
    sharedDataStore.createEvaluation(evaluation);
  }

  // 快捷回复相关方法
  getQuickReplies(): QuickReply[] {
    return sharedDataStore.getQuickReplies();
  }

  addQuickReply(quickReply: QuickReply): void {
    sharedDataStore.addQuickReply(quickReply);
  }

  updateQuickReply(id: string, updates: Partial<QuickReply>): void {
    sharedDataStore.updateQuickReply(id, updates);
  }

  deleteQuickReply(id: string): void {
    sharedDataStore.deleteQuickReply(id);
  }

  // 排队相关方法
  getQueue(): QueueItem[] {
    return sharedDataStore.getQueue();
  }

  addToQueue(item: QueueItem): void {
    sharedDataStore.addToQueue(item);
  }

  removeFromQueue(userId: string): void {
    sharedDataStore.removeFromQueue(userId);
  }

  getNextInQueue(): QueueItem | undefined {
    return sharedDataStore.getNextInQueue();
  }

  getQueuePosition(userId: string): number {
    return sharedDataStore.getQueuePosition(userId);
  }

  // 转接相关方法
  getTransferRequests(): TransferRequest[] {
    return sharedDataStore.getTransferRequests();
  }

  getTransferRequest(id: string): TransferRequest | undefined {
    return sharedDataStore.getTransferRequest(id);
  }

  getPendingTransferRequests(agentId: string): TransferRequest[] {
    return sharedDataStore.getPendingTransferRequests(agentId);
  }

  createTransferRequest(request: TransferRequest): void {
    sharedDataStore.createTransferRequest(request);
  }

  updateTransferRequest(id: string, updates: Partial<TransferRequest>): void {
    sharedDataStore.updateTransferRequest(id, updates);
  }
}

export const dataStore = new DataStore();
