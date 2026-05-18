import { TransferRequest, TransferStatus, Message, Conversation } from '@/types';
import { generateId } from '@/utils';
import { dataStore } from './dataStore';
import { webSocketService } from './webSocketService';
import { chatService } from './chatService';

class TransferService {
  async createTransferRequest(
    conversationId: string,
    fromAgentId: string,
    fromAgentName: string,
    toAgentId: string,
    toAgentName: string,
    reason?: string
  ): Promise<TransferRequest> {
    const conversation = dataStore.getConversation(conversationId);
    if (!conversation) {
      throw new Error('会话不存在');
    }

    if (conversation.status === 'transferring') {
      throw new Error('该会话正在转接中');
    }

    const toAgent = dataStore.getAgent(toAgentId);
    if (!toAgent) {
      throw new Error('目标客服不存在');
    }

    if (toAgent.status !== 'online') {
      throw new Error('目标客服不在线');
    }

    const transferRequest: TransferRequest = {
      id: generateId(),
      conversationId,
      fromAgentId,
      fromAgentName,
      toAgentId,
      toAgentName,
      status: 'pending',
      reason,
      createdAt: new Date()
    };

    dataStore.createTransferRequest(transferRequest);
    dataStore.updateConversation(conversationId, {
      status: 'transferring'
    });

    const systemMessage: Message = {
      id: generateId(),
      conversationId,
      senderId: 'system',
      senderName: '系统',
      senderType: 'system',
      content: `正在将会话转接给客服 ${toAgentName}，请稍候...`,
      type: 'system',
      timestamp: new Date(),
      isRead: true
    };
    dataStore.addMessage(systemMessage);

    webSocketService.sendTransferRequest(transferRequest);
    webSocketService.sendMessage(systemMessage);

    return transferRequest;
  }

  async acceptTransfer(
    requestId: string,
    acceptingAgentId: string
  ): Promise<void> {
    const request = dataStore.getTransferRequest(requestId);
    if (!request) {
      throw new Error('转接请求不存在');
    }

    if (request.status !== 'pending') {
      throw new Error('转接请求已被处理');
    }

    if (request.toAgentId !== acceptingAgentId) {
      throw new Error('您无权接受此转接请求');
    }

    dataStore.updateTransferRequest(requestId, {
      status: 'accepted',
      respondedAt: new Date()
    });

    const conversation = dataStore.getConversation(request.conversationId);
    if (conversation) {
      dataStore.updateConversation(request.conversationId, {
        status: 'active',
        agentId: request.toAgentId,
        agentName: request.toAgentName
      });

      const systemMessage: Message = {
        id: generateId(),
        conversationId: request.conversationId,
        senderId: 'system',
        senderName: '系统',
        senderType: 'system',
        content: `客服 ${request.toAgentName} 已接受转接，开始为您服务。`,
        type: 'system',
        timestamp: new Date(),
        isRead: true
      };
      dataStore.addMessage(systemMessage);

      webSocketService.acceptTransfer(requestId);
      webSocketService.sendMessage(systemMessage);
    }
  }

  async rejectTransfer(
    requestId: string,
    rejectingAgentId: string,
    reason?: string
  ): Promise<void> {
    const request = dataStore.getTransferRequest(requestId);
    if (!request) {
      throw new Error('转接请求不存在');
    }

    if (request.status !== 'pending') {
      throw new Error('转接请求已被处理');
    }

    if (request.toAgentId !== rejectingAgentId) {
      throw new Error('您无权拒绝此转接请求');
    }

    dataStore.updateTransferRequest(requestId, {
      status: 'rejected',
      respondedAt: new Date()
    });

    const conversation = dataStore.getConversation(request.conversationId);
    if (conversation) {
      dataStore.updateConversation(request.conversationId, {
        status: 'active'
      });

      const systemMessage: Message = {
        id: generateId(),
        conversationId: request.conversationId,
        senderId: 'system',
        senderName: '系统',
        senderType: 'system',
        content: reason 
          ? `转接被拒绝：${reason}，继续由原客服服务。`
          : '转接被拒绝，继续由原客服服务。',
        type: 'system',
        timestamp: new Date(),
        isRead: true
      };
      dataStore.addMessage(systemMessage);

      webSocketService.rejectTransfer(requestId, reason);
      webSocketService.sendMessage(systemMessage);
    }
  }

  getPendingTransferRequests(agentId: string): TransferRequest[] {
    return dataStore.getPendingTransferRequests(agentId);
  }

  getAllTransferRequests(): TransferRequest[] {
    return dataStore.getTransferRequests();
  }

  getTransferRequest(id: string): TransferRequest | undefined {
    return dataStore.getTransferRequest(id);
  }
}

export const transferService = new TransferService();
