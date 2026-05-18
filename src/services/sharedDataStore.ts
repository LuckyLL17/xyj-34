import { 
  Agent, 
  User, 
  Conversation, 
  Message, 
  Evaluation, 
  QuickReply, 
  QueueItem, 
  TransferRequest
} from '@/types';
import { generateId } from '@/utils';

const STORAGE_KEY = 'customer-service-data';

interface StoredData {
  agents: Agent[];
  users: User[];
  conversations: Conversation[];
  messages: Record<string, Message[]>;
  evaluations: Evaluation[];
  quickReplies: QuickReply[];
  queue: QueueItem[];
  transferRequests: TransferRequest[];
}

class SharedDataStore {
  private channel: BroadcastChannel;

  constructor() {
    this.channel = new BroadcastChannel('customer-service-data-sync');
    this.initializeStorage();
    this.setupSyncListener();
  }

  private initializeStorage(): void {
    if (!localStorage.getItem(STORAGE_KEY)) {
      this.createMockData();
    }
  }

  private createMockData(): void {
    const agent1: Agent = {
      id: generateId(),
      name: '张小明',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=agent1',
      status: 'online',
      maxConversations: 3,
      currentConversations: 0,
      createdAt: new Date()
    };

    const agent2: Agent = {
      id: generateId(),
      name: '李小红',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=agent2',
      status: 'online',
      maxConversations: 3,
      currentConversations: 0,
      createdAt: new Date()
    };

    const agent3: Agent = {
      id: generateId(),
      name: '王大明',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=agent3',
      status: 'offline',
      maxConversations: 3,
      currentConversations: 0,
      createdAt: new Date()
    };

    const quickReplies: QuickReply[] = [
      {
        id: generateId(),
        title: '问候语',
        content: '您好！很高兴为您服务，请问有什么可以帮您的吗？',
        category: '问候',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: generateId(),
        title: '感谢语',
        content: '感谢您的咨询，祝您生活愉快！如果还有其他问题，欢迎随时联系我们。',
        category: '结束',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: generateId(),
        title: '请稍等',
        content: '请您稍等一下，我正在为您查询相关信息。',
        category: '常用',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: generateId(),
        title: '转接说明',
        content: '抱歉，这个问题我需要转接给专业的客服人员来处理，请您稍等。',
        category: '转接',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];

    const initialData: StoredData = {
      agents: [agent1, agent2, agent3],
      users: [],
      conversations: [],
      messages: {},
      evaluations: [],
      quickReplies,
      queue: [],
      transferRequests: []
    };

    this.saveToStorage(initialData);
  }

  private getFromStorage(): StoredData {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) {
      this.createMockData();
      return this.getFromStorage();
    }
    return this.parseStoredData(JSON.parse(data));
  }

  private parseStoredData(data: any): StoredData {
    return {
      ...data,
      agents: data.agents.map((a: any) => ({
        ...a,
        createdAt: new Date(a.createdAt)
      })),
      users: data.users.map((u: any) => u),
      conversations: data.conversations.map((c: any) => ({
        ...c,
        startedAt: new Date(c.startedAt),
        endedAt: c.endedAt ? new Date(c.endedAt) : undefined,
        lastMessage: c.lastMessage ? {
          ...c.lastMessage,
          timestamp: new Date(c.lastMessage.timestamp)
        } : undefined
      })),
      messages: Object.fromEntries(
        Object.entries(data.messages).map(([key, msgs]) => [
          key,
          (msgs as any[]).map(m => ({ ...m, timestamp: new Date(m.timestamp) }))
        ])
      ),
      evaluations: data.evaluations.map((e: any) => ({
        ...e,
        createdAt: new Date(e.createdAt)
      })),
      quickReplies: data.quickReplies.map((qr: any) => ({
        ...qr,
        createdAt: new Date(qr.createdAt),
        updatedAt: new Date(qr.updatedAt)
      })),
      queue: data.queue.map((q: any) => ({
        ...q,
        joinedAt: new Date(q.joinedAt)
      })),
      transferRequests: data.transferRequests.map((t: any) => ({
        ...t,
        createdAt: new Date(t.createdAt)
      }))
    };
  }

  private saveToStorage(data: StoredData): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    this.broadcastChange();
  }

  private setupSyncListener(): void {
    this.channel.onmessage = (event) => {
      if (event.data.type === 'data-changed') {
        window.dispatchEvent(new CustomEvent('data-synced'));
      }
    };

    window.addEventListener('storage', (e) => {
      if (e.key === STORAGE_KEY) {
        window.dispatchEvent(new CustomEvent('data-synced'));
      }
    });
  }

  private broadcastChange(): void {
    this.channel.postMessage({ type: 'data-changed' });
  }

  // 客服相关方法
  getAgents(): Agent[] {
    return this.getFromStorage().agents;
  }

  getAgent(id: string): Agent | undefined {
    return this.getAgents().find(a => a.id === id);
  }

  getAgentsByStatus(status: Agent['status']): Agent[] {
    return this.getAgents().filter(agent => agent.status === status);
  }

  updateAgentStatus(id: string, status: Agent['status']): void {
    const data = this.getFromStorage();
    const agentIndex = data.agents.findIndex(a => a.id === id);
    if (agentIndex !== -1) {
      data.agents[agentIndex] = { ...data.agents[agentIndex], status };
      this.saveToStorage(data);
    }
  }

  updateAgent(id: string, updates: Partial<Agent>): void {
    const data = this.getFromStorage();
    const agentIndex = data.agents.findIndex(a => a.id === id);
    if (agentIndex !== -1) {
      data.agents[agentIndex] = { ...data.agents[agentIndex], ...updates };
      this.saveToStorage(data);
    }
  }

  addAgent(agent: Agent): void {
    const data = this.getFromStorage();
    data.agents.push(agent);
    this.saveToStorage(data);
  }

  deleteAgent(id: string): void {
    const data = this.getFromStorage();
    data.agents = data.agents.filter(a => a.id !== id);
    this.saveToStorage(data);
  }

  // 用户相关方法
  getUsers(): User[] {
    return this.getFromStorage().users;
  }

  getUser(id: string): User | undefined {
    return this.getUsers().find(u => u.id === id);
  }

  createUser(user: User): void {
    const data = this.getFromStorage();
    const existingIndex = data.users.findIndex(u => u.id === user.id);
    if (existingIndex === -1) {
      data.users.push(user);
    } else {
      data.users[existingIndex] = user;
    }
    this.saveToStorage(data);
  }

  updateUser(id: string, updates: Partial<User>): void {
    const data = this.getFromStorage();
    const userIndex = data.users.findIndex(u => u.id === id);
    if (userIndex !== -1) {
      data.users[userIndex] = { ...data.users[userIndex], ...updates };
      this.saveToStorage(data);
    }
  }

  deleteUser(id: string): void {
    const data = this.getFromStorage();
    data.users = data.users.filter(u => u.id !== id);
    this.saveToStorage(data);
  }

  // 会话相关方法
  getConversations(): Conversation[] {
    return this.getFromStorage().conversations;
  }

  getConversation(id: string): Conversation | undefined {
    return this.getConversations().find(c => c.id === id);
  }

  getConversationsByAgent(agentId: string): Conversation[] {
    return this.getConversations().filter(conv => conv.agentId === agentId);
  }

  getConversationsByStatus(status: Conversation['status']): Conversation[] {
    return this.getConversations().filter(conv => conv.status === status);
  }

  createConversation(conversation: Conversation): void {
    const data = this.getFromStorage();
    data.conversations.push(conversation);
    data.messages[conversation.id] = [];
    
    const agentIndex = data.agents.findIndex(a => a.id === conversation.agentId);
    if (agentIndex !== -1) {
      data.agents[agentIndex].currentConversations++;
    }
    
    this.saveToStorage(data);
  }

  updateConversation(id: string, updates: Partial<Conversation>): void {
    const data = this.getFromStorage();
    const convIndex = data.conversations.findIndex(c => c.id === id);
    if (convIndex !== -1) {
      const oldConv = data.conversations[convIndex];
      const newConv = { ...oldConv, ...updates };
      
      if (oldConv.status === 'active' && newConv.status === 'ended') {
        const agentIndex = data.agents.findIndex(a => a.id === oldConv.agentId);
        if (agentIndex !== -1 && data.agents[agentIndex].currentConversations > 0) {
          data.agents[agentIndex].currentConversations--;
        }
      }
      
      data.conversations[convIndex] = newConv;
      this.saveToStorage(data);
    }
  }

  // 消息相关方法
  getMessages(conversationId: string): Message[] {
    return this.getFromStorage().messages[conversationId] || [];
  }

  addMessage(message: Message): void {
    const data = this.getFromStorage();
    if (!data.messages[message.conversationId]) {
      data.messages[message.conversationId] = [];
    }
    data.messages[message.conversationId].push(message);

    const convIndex = data.conversations.findIndex(c => c.id === message.conversationId);
    if (convIndex !== -1) {
      data.conversations[convIndex].lastMessage = {
        content: message.content,
        timestamp: message.timestamp,
        senderType: message.senderType
      };
      
      if (message.senderType === 'user') {
        data.conversations[convIndex].unreadCount++;
      }
    }
    
    this.saveToStorage(data);
  }

  markMessagesAsRead(conversationId: string): void {
    const data = this.getFromStorage();
    const convIndex = data.conversations.findIndex(c => c.id === conversationId);
    if (convIndex !== -1) {
      data.conversations[convIndex].unreadCount = 0;
      this.saveToStorage(data);
    }
  }

  // 评价相关方法
  getEvaluations(): Evaluation[] {
    return this.getFromStorage().evaluations;
  }

  getEvaluation(id: string): Evaluation | undefined {
    return this.getEvaluations().find(e => e.id === id);
  }

  getEvaluationByConversation(conversationId: string): Evaluation | undefined {
    return this.getEvaluations().find(e => e.conversationId === conversationId);
  }

  createEvaluation(evaluation: Evaluation): void {
    const data = this.getFromStorage();
    data.evaluations.push(evaluation);
    this.saveToStorage(data);
  }

  // 快捷回复相关方法
  getQuickReplies(): QuickReply[] {
    return this.getFromStorage().quickReplies;
  }

  addQuickReply(quickReply: QuickReply): void {
    const data = this.getFromStorage();
    data.quickReplies.push(quickReply);
    this.saveToStorage(data);
  }

  updateQuickReply(id: string, updates: Partial<QuickReply>): void {
    const data = this.getFromStorage();
    const qrIndex = data.quickReplies.findIndex(qr => qr.id === id);
    if (qrIndex !== -1) {
      data.quickReplies[qrIndex] = { ...data.quickReplies[qrIndex], ...updates, updatedAt: new Date() };
      this.saveToStorage(data);
    }
  }

  deleteQuickReply(id: string): void {
    const data = this.getFromStorage();
    data.quickReplies = data.quickReplies.filter(qr => qr.id !== id);
    this.saveToStorage(data);
  }

  // 排队相关方法
  getQueue(): QueueItem[] {
    return this.getFromStorage().queue;
  }

  addToQueue(item: QueueItem): void {
    const data = this.getFromStorage();
    item.position = data.queue.length + 1;
    data.queue.push(item);
    this.saveToStorage(data);
  }

  removeFromQueue(userId: string): void {
    const data = this.getFromStorage();
    data.queue = data.queue.filter(item => item.userId !== userId);
    data.queue.forEach((item, index) => {
      item.position = index + 1;
    });
    this.saveToStorage(data);
  }

  getNextInQueue(): QueueItem | undefined {
    return this.getQueue()[0];
  }

  getQueuePosition(userId: string): number {
    const item = this.getQueue().find(i => i.userId === userId);
    return item ? item.position : 0;
  }

  // 转接相关方法
  getTransferRequests(): TransferRequest[] {
    return this.getFromStorage().transferRequests;
  }

  getTransferRequest(id: string): TransferRequest | undefined {
    return this.getTransferRequests().find(t => t.id === id);
  }

  getPendingTransferRequests(agentId: string): TransferRequest[] {
    return this.getTransferRequests().filter(
      req => req.toAgentId === agentId && req.status === 'pending'
    );
  }

  createTransferRequest(request: TransferRequest): void {
    const data = this.getFromStorage();
    data.transferRequests.push(request);
    this.saveToStorage(data);
  }

  updateTransferRequest(id: string, updates: Partial<TransferRequest>): void {
    const data = this.getFromStorage();
    const reqIndex = data.transferRequests.findIndex(r => r.id === id);
    if (reqIndex !== -1) {
      data.transferRequests[reqIndex] = { ...data.transferRequests[reqIndex], ...updates };
      this.saveToStorage(data);
    }
  }

  // 监听数据变化
  onDataChange(callback: () => void): () => void {
    const handler = () => callback();
    window.addEventListener('data-synced', handler);
    return () => window.removeEventListener('data-synced', handler);
  }

  // 重置数据（用于测试）
  reset(): void {
    localStorage.removeItem(STORAGE_KEY);
    this.createMockData();
  }
}

export const sharedDataStore = new SharedDataStore();
