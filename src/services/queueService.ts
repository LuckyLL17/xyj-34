import { QueueItem, User, Agent, AgentStatus } from '@/types';
import { generateId } from '@/utils';
import { dataStore } from './dataStore';
import { webSocketService } from './webSocketService';

class QueueService {
  private readonly AVERAGE_WAIT_TIME_PER_USER = 300; // 5分钟/人，单位秒

  addToQueue(user: User): QueueItem {
    const existingItem = dataStore.getQueue().find(item => item.userId === user.id);
    if (existingItem) {
      return existingItem;
    }

    const queueItem: QueueItem = {
      id: generateId(),
      userId: user.id,
      userName: user.name,
      userAvatar: user.avatar,
      position: 0,
      joinedAt: new Date(),
      estimatedWaitTime: this.calculateEstimatedWaitTime()
    };

    dataStore.addToQueue(queueItem);
    this.broadcastQueueUpdate();

    return queueItem;
  }

  removeFromQueue(userId: string): void {
    dataStore.removeFromQueue(userId);
    this.broadcastQueueUpdate();
  }

  getQueue(): QueueItem[] {
    return dataStore.getQueue();
  }

  getQueuePosition(userId: string): number {
    return dataStore.getQueuePosition(userId);
  }

  getNextInQueue(): QueueItem | undefined {
    return dataStore.getNextInQueue();
  }

  isQueueEmpty(): boolean {
    return dataStore.getQueue().length === 0;
  }

  getAvailableAgents(): Agent[] {
    const onlineAgents = dataStore.getAgentsByStatus('online');
    return onlineAgents.filter(agent => 
      agent.currentConversations < agent.maxConversations
    );
  }

  hasAvailableAgents(): boolean {
    return this.getAvailableAgents().length > 0;
  }

  private calculateEstimatedWaitTime(): number {
    const queueLength = dataStore.getQueue().length;
    const availableAgents = this.getAvailableAgents().length;
    
    if (availableAgents === 0) {
      return queueLength * this.AVERAGE_WAIT_TIME_PER_USER;
    }

    return Math.ceil((queueLength * this.AVERAGE_WAIT_TIME_PER_USER) / availableAgents);
  }

  private broadcastQueueUpdate(): void {
    const queue = dataStore.getQueue();
    webSocketService.updateQueue(queue);
  }

  formatWaitTime(seconds: number): string {
    if (seconds < 60) {
      return '小于1分钟';
    } else if (seconds < 3600) {
      const minutes = Math.ceil(seconds / 60);
      return `约${minutes}分钟`;
    } else {
      const hours = Math.floor(seconds / 3600);
      const minutes = Math.ceil((seconds % 3600) / 60);
      return `约${hours}小时${minutes}分钟`;
    }
  }
}

export const queueService = new QueueService();
