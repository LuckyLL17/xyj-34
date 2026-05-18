import { Agent, User, AgentStatus, Conversation } from '@/types';
import { dataStore } from './dataStore';
import { queueService } from './queueService';
import { chatService } from './chatService';
import { webSocketService } from './webSocketService';

export type AssignmentMode = 'auto' | 'manual';

class AssignmentService {
  private assignmentMode: AssignmentMode = 'auto';
  private randomAssignmentEnabled: boolean = true;

  setAssignmentMode(mode: AssignmentMode): void {
    this.assignmentMode = mode;
  }

  getAssignmentMode(): AssignmentMode {
    return this.assignmentMode;
  }

  setRandomAssignment(enabled: boolean): void {
    this.randomAssignmentEnabled = enabled;
  }

  isRandomAssignmentEnabled(): boolean {
    return this.randomAssignmentEnabled;
  }

  async assignUserToAgent(
    user: User,
    agentId?: string
  ): Promise<{ conversation?: Conversation; queued: boolean; queuePosition?: number }> {
    if (!this.randomAssignmentEnabled && !agentId) {
      throw new Error('手动分配模式需要指定客服ID');
    }

    if (this.randomAssignmentEnabled) {
      return this.autoAssign(user);
    } else if (agentId) {
      return this.manualAssign(user, agentId);
    }

    throw new Error('分配模式配置错误');
  }

  private async autoAssign(user: User): Promise<{ conversation?: Conversation; queued: boolean; queuePosition?: number }> {
    const availableAgents = queueService.getAvailableAgents();

    if (availableAgents.length === 0) {
      const queueItem = queueService.addToQueue(user);
      return {
        queued: true,
        queuePosition: queueItem.position
      };
    }

    const selectedAgent = this.selectBestAgent(availableAgents);
    const conversation = await chatService.createConversation(user, selectedAgent);

    return {
      conversation,
      queued: false
    };
  }

  private async manualAssign(
    user: User, 
    agentId: string
  ): Promise<{ conversation?: Conversation; queued: boolean; queuePosition?: number }> {
    const agent = dataStore.getAgent(agentId);

    if (!agent) {
      throw new Error('指定的客服不存在');
    }

    if (agent.status !== 'online') {
      throw new Error('指定的客服不在线');
    }

    if (agent.currentConversations >= agent.maxConversations) {
      throw new Error('指定的客服会话数已达上限');
    }

    const conversation = await chatService.createConversation(user, agent);

    return {
      conversation,
      queued: false
    };
  }

  private selectBestAgent(agents: Agent[]): Agent {
    if (agents.length === 0) {
      throw new Error('没有可用的客服');
    }

    return agents.reduce((best, current) => {
      const bestLoad = best.currentConversations / best.maxConversations;
      const currentLoad = current.currentConversations / current.maxConversations;

      if (currentLoad < bestLoad) {
        return current;
      }
      return best;
    });
  }

  async tryAssignFromQueue(): Promise<Conversation | null> {
    if (!this.randomAssignmentEnabled) {
      return null;
    }

    if (queueService.isQueueEmpty()) {
      return null;
    }

    const availableAgents = queueService.getAvailableAgents();
    if (availableAgents.length === 0) {
      return null;
    }

    const nextUser = queueService.getNextInQueue();
    if (!nextUser) {
      return null;
    }

    const user: User = {
      id: nextUser.userId,
      name: nextUser.userName,
      avatar: nextUser.userAvatar
    };

    const selectedAgent = this.selectBestAgent(availableAgents);
    const conversation = await chatService.createConversation(user, selectedAgent);

    queueService.removeFromQueue(nextUser.userId);

    return conversation;
  }

  getAgentsWithStats(): Array<Agent & { load: number }> {
    return dataStore.getAgents().map(agent => ({
      ...agent,
      load: agent.currentConversations / agent.maxConversations
    }));
  }
}

export const assignmentService = new AssignmentService();
