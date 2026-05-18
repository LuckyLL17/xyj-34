import { Evaluation, EvaluationInvite, EvaluationRating, Message } from '@/types';
import { generateId } from '@/utils';
import { dataStore } from './dataStore';
import { webSocketService } from './webSocketService';

class EvaluationService {
  async inviteEvaluation(
    conversationId: string,
    agentId: string,
    agentName: string,
    userId: string
  ): Promise<EvaluationInvite> {
    const conversation = dataStore.getConversation(conversationId);
    if (!conversation) {
      throw new Error('会话不存在');
    }

    if (conversation.status !== 'ended') {
      throw new Error('只能在结束会话后邀请评价');
    }

    if (conversation.evaluationId) {
      throw new Error('该会话已有评价');
    }

    const invite: EvaluationInvite = {
      id: generateId(),
      conversationId,
      agentId,
      userId,
      status: 'pending',
      createdAt: new Date()
    };

    const systemMessage: Message = {
      id: generateId(),
      conversationId,
      senderId: 'system',
      senderName: '系统',
      senderType: 'system',
      content: `客服 ${agentName} 邀请您对本次服务进行评价，请选择评分并填写评价内容。`,
      type: 'system',
      timestamp: new Date(),
      isRead: true
    };
    dataStore.addMessage(systemMessage);

    webSocketService.sendMessage(systemMessage);

    return invite;
  }

  async submitEvaluation(
    conversationId: string,
    userId: string,
    agentId: string,
    rating: EvaluationRating,
    comment?: string
  ): Promise<Evaluation> {
    const conversation = dataStore.getConversation(conversationId);
    if (!conversation) {
      throw new Error('会话不存在');
    }

    if (conversation.evaluationId) {
      throw new Error('该会话已有评价');
    }

    const evaluation: Evaluation = {
      id: generateId(),
      conversationId,
      userId,
      agentId,
      rating,
      comment,
      createdAt: new Date(),
      invitedAt: new Date()
    };

    dataStore.createEvaluation(evaluation);
    dataStore.updateConversation(conversationId, {
      evaluationId: evaluation.id
    });

    const systemMessage: Message = {
      id: generateId(),
      conversationId,
      senderId: 'system',
      senderName: '系统',
      senderType: 'system',
      content: `感谢您的评价！您的评分：${this.formatRating(rating)}${comment ? `，评价内容：${comment}` : ''}`,
      type: 'system',
      timestamp: new Date(),
      isRead: true
    };
    dataStore.addMessage(systemMessage);

    webSocketService.sendEvaluation(evaluation);
    webSocketService.sendMessage(systemMessage);

    return evaluation;
  }

  getEvaluation(id: string): Evaluation | undefined {
    return dataStore.getEvaluation(id);
  }

  getEvaluationByConversation(conversationId: string): Evaluation | undefined {
    const conversation = dataStore.getConversation(conversationId);
    if (!conversation || !conversation.evaluationId) {
      return undefined;
    }
    return dataStore.getEvaluation(conversation.evaluationId);
  }

  getAgentEvaluations(agentId: string): Evaluation[] {
    const conversations = dataStore.getConversationsByAgent(agentId);
    const evaluations: Evaluation[] = [];

    conversations.forEach(conv => {
      if (conv.evaluationId) {
        const evaluation = dataStore.getEvaluation(conv.evaluationId);
        if (evaluation) {
          evaluations.push(evaluation);
        }
      }
    });

    return evaluations.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  getAgentAverageRating(agentId: string): number {
    const evaluations = this.getAgentEvaluations(agentId);
    if (evaluations.length === 0) {
      return 0;
    }

    const total = evaluations.reduce((sum, e) => sum + e.rating, 0);
    return total / evaluations.length;
  }

  private formatRating(rating: EvaluationRating): string {
    const stars = '★'.repeat(rating) + '☆'.repeat(5 - rating);
    return `${stars} (${rating}星)`;
  }
}

export const evaluationService = new EvaluationService();
