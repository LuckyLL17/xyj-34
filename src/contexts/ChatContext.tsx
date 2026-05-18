import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback, useRef } from 'react';
import { 
  Conversation, 
  Message, 
  Agent, 
  User, 
  QueueItem,
  TransferRequest,
  Evaluation,
  AgentStatus,
  ConversationStatus
} from '@/types';
import { 
  chatService, 
  assignmentService, 
  queueService, 
  transferService, 
  evaluationService,
  dataStore,
  webSocketService,
  sharedDataStore
} from '@/services';
import { useAuth } from './AuthContext';
import { useWebSocket } from './WebSocketContext';

interface ChatContextType {
  conversations: Conversation[];
  currentConversation: Conversation | null;
  messages: Message[];
  queueItem: QueueItem | null;
  pendingTransfers: TransferRequest[];
  isLoading: boolean;
  error: string | null;
  
  selectConversation: (conversationId: string) => void;
  sendMessage: (content: string) => Promise<void>;
  startChat: (userName: string) => Promise<{ queued: boolean; conversation?: Conversation }>;
  endChat: () => Promise<void>;
  leaveQueue: () => void;
  
  createTransferRequest: (toAgentId: string, toAgentName: string, reason?: string) => Promise<void>;
  acceptTransfer: (requestId: string) => Promise<void>;
  rejectTransfer: (requestId: string, reason?: string) => Promise<void>;
  
  inviteEvaluation: () => Promise<void>;
  submitEvaluation: (rating: 1 | 2 | 3 | 4 | 5, comment?: string) => Promise<void>;
  getEvaluation: () => Evaluation | undefined;
  
  refreshConversations: () => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

interface ChatProviderProps {
  children: ReactNode;
}

export const ChatProvider: React.FC<ChatProviderProps> = ({ children }) => {
  const { currentUser, role } = useAuth();
  const { subscribe } = useWebSocket();
  
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversation, setCurrentConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [queueItem, setQueueItem] = useState<QueueItem | null>(null);
  const [pendingTransfers, setPendingTransfers] = useState<TransferRequest[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const currentConversationIdRef = useRef<string | null>(null);

  const refreshConversations = useCallback(() => {
    if (!currentUser || !role) return;
    
    if (role === 'agent') {
      const agentConversations = chatService.getAgentConversations(currentUser.id);
      setConversations(agentConversations);
      
      const transfers = transferService.getPendingTransferRequests(currentUser.id);
      setPendingTransfers(transfers);
    }
  }, [currentUser, role]);

  const refreshCurrentMessages = useCallback(() => {
    const convId = currentConversationIdRef.current;
    if (convId) {
      const updatedMsgs = chatService.getMessages(convId);
      setMessages(updatedMsgs);
      
      const updatedConv = chatService.getConversation(convId);
      if (updatedConv) {
        setCurrentConversation(updatedConv);
      }
    }
  }, []);

  const selectConversation = useCallback((conversationId: string) => {
    const conversation = chatService.getConversation(conversationId);
    if (conversation) {
      currentConversationIdRef.current = conversationId;
      setCurrentConversation(conversation);
      const msgs = chatService.getMessages(conversationId);
      setMessages(msgs);
      chatService.markAsRead(conversationId);
    }
  }, []);

  const sendMessage = useCallback(async (content: string) => {
    if (!currentConversation || !currentUser) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      const senderType = role === 'user' ? 'user' : 'agent';
      await chatService.sendMessage(
        currentConversation.id,
        currentUser.id,
        currentUser.name,
        senderType,
        content
      );
      
      const updatedMessages = chatService.getMessages(currentConversation.id);
      setMessages(updatedMessages);
    } catch (err) {
      setError(err instanceof Error ? err.message : '发送消息失败');
    } finally {
      setIsLoading(false);
    }
  }, [currentConversation, currentUser, role]);

  const startChat = useCallback(async (userName: string): Promise<{ queued: boolean; conversation?: Conversation }> => {
    if (role !== 'user') {
      throw new Error('只有用户可以发起聊天');
    }

    setIsLoading(true);
    setError(null);

    try {
      const user: User = {
        id: currentUser!.id,
        name: userName,
        avatar: currentUser!.avatar
      };

      dataStore.createUser(user);

      const result = await assignmentService.assignUserToAgent(user);
      
      if (result.queued) {
        const queuePos = queueService.getQueuePosition(user.id);
        const queueItems = queueService.getQueue();
        const item = queueItems.find(i => i.userId === user.id);
        setQueueItem(item || null);
        return { queued: true };
      } else if (result.conversation) {
        currentConversationIdRef.current = result.conversation.id;
        setCurrentConversation(result.conversation);
        const msgs = chatService.getMessages(result.conversation.id);
        setMessages(msgs);
        return { queued: false, conversation: result.conversation };
      }
      
      return { queued: false };
    } catch (err) {
      setError(err instanceof Error ? err.message : '发起聊天失败');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [role, currentUser]);

  const endChat = useCallback(async () => {
    if (!currentConversation || !currentUser) return;
    
    setIsLoading(true);
    setError(null);

    try {
      const endedBy = role === 'user' ? 'user' : 'agent';
      await chatService.endConversation(currentConversation.id, endedBy);
      
      const updatedMessages = chatService.getMessages(currentConversation.id);
      setMessages(updatedMessages);
      refreshConversations();
    } catch (err) {
      setError(err instanceof Error ? err.message : '结束聊天失败');
    } finally {
      setIsLoading(false);
    }
  }, [currentConversation, currentUser, role, refreshConversations]);

  const leaveQueue = useCallback(() => {
    if (!currentUser) return;
    queueService.removeFromQueue(currentUser.id);
    setQueueItem(null);
  }, [currentUser]);

  const createTransferRequest = useCallback(async (toAgentId: string, toAgentName: string, reason?: string) => {
    if (!currentConversation || !currentUser || role !== 'agent') return;

    setIsLoading(true);
    setError(null);

    try {
      await transferService.createTransferRequest(
        currentConversation.id,
        currentUser.id,
        currentUser.name,
        toAgentId,
        toAgentName,
        reason
      );

      const updatedMessages = chatService.getMessages(currentConversation.id);
      setMessages(updatedMessages);
    } catch (err) {
      setError(err instanceof Error ? err.message : '创建转接请求失败');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [currentConversation, currentUser, role]);

  const acceptTransfer = useCallback(async (requestId: string) => {
    if (!currentUser || role !== 'agent') return;

    setIsLoading(true);
    setError(null);

    try {
      await transferService.acceptTransfer(requestId, currentUser.id);
      refreshConversations();
    } catch (err) {
      setError(err instanceof Error ? err.message : '接受转接失败');
    } finally {
      setIsLoading(false);
    }
  }, [currentUser, role, refreshConversations]);

  const rejectTransfer = useCallback(async (requestId: string, reason?: string) => {
    if (!currentUser || role !== 'agent') return;

    setIsLoading(true);
    setError(null);

    try {
      await transferService.rejectTransfer(requestId, currentUser.id, reason);
      refreshConversations();
    } catch (err) {
      setError(err instanceof Error ? err.message : '拒绝转接失败');
    } finally {
      setIsLoading(false);
    }
  }, [currentUser, role, refreshConversations]);

  const inviteEvaluation = useCallback(async () => {
    if (!currentConversation || !currentUser || role !== 'agent') return;

    setIsLoading(true);
    setError(null);

    try {
      await evaluationService.inviteEvaluation(
        currentConversation.id,
        currentUser.id,
        currentUser.name,
        currentConversation.userId
      );

      const updatedMessages = chatService.getMessages(currentConversation.id);
      setMessages(updatedMessages);
    } catch (err) {
      setError(err instanceof Error ? err.message : '邀请评价失败');
    } finally {
      setIsLoading(false);
    }
  }, [currentConversation, currentUser, role]);

  const submitEvaluation = useCallback(async (rating: 1 | 2 | 3 | 4 | 5, comment?: string) => {
    if (!currentConversation || !currentUser || role !== 'user') return;

    setIsLoading(true);
    setError(null);

    try {
      await evaluationService.submitEvaluation(
        currentConversation.id,
        currentUser.id,
        currentConversation.agentId,
        rating,
        comment
      );

      const updatedMessages = chatService.getMessages(currentConversation.id);
      setMessages(updatedMessages);
    } catch (err) {
      setError(err instanceof Error ? err.message : '提交评价失败');
    } finally {
      setIsLoading(false);
    }
  }, [currentConversation, currentUser, role]);

  const getEvaluation = useCallback((): Evaluation | undefined => {
    if (!currentConversation) return undefined;
    return evaluationService.getEvaluationByConversation(currentConversation.id);
  }, [currentConversation]);

  useEffect(() => {
    const convId = currentConversation?.id || null;
    currentConversationIdRef.current = convId;
  }, [currentConversation?.id]);

  useEffect(() => {
    const handleDataChange = () => {
      refreshConversations();
      if (currentConversationIdRef.current) {
        refreshCurrentMessages();
      }
    };

    const unsubscribe = sharedDataStore.onDataChange(handleDataChange);
    return unsubscribe;
  }, [refreshConversations, refreshCurrentMessages]);

  useEffect(() => {
    if (!subscribe) return;

    const unsubscribers: (() => void)[] = [];

    const messageUnsub = subscribe<Message>('message', (event) => {
      const convId = currentConversationIdRef.current;
      if (convId && event.payload.conversationId === convId) {
        refreshCurrentMessages();
      }
      refreshConversations();
    });
    unsubscribers.push(messageUnsub);

    const conversationUnsub = subscribe<Conversation>('conversation_created', (event) => {
      refreshConversations();
    });
    unsubscribers.push(conversationUnsub);

    const endUnsub = subscribe<{ conversationId: string }>('conversation_ended', (event) => {
      const convId = currentConversationIdRef.current;
      if (convId === event.payload.conversationId) {
        refreshCurrentMessages();
      }
      refreshConversations();
    });
    unsubscribers.push(endUnsub);

    const transferUnsub = subscribe<TransferRequest>('transfer_request', (event) => {
      if (role === 'agent') {
        refreshConversations();
      }
    });
    unsubscribers.push(transferUnsub);

    return () => {
      unsubscribers.forEach(unsub => unsub());
    };
  }, [subscribe, role, refreshConversations, refreshCurrentMessages]);

  useEffect(() => {
    refreshConversations();
  }, [refreshConversations]);

  const value: ChatContextType = {
    conversations,
    currentConversation,
    messages,
    queueItem,
    pendingTransfers,
    isLoading,
    error,
    selectConversation,
    sendMessage,
    startChat,
    endChat,
    leaveQueue,
    createTransferRequest,
    acceptTransfer,
    rejectTransfer,
    inviteEvaluation,
    submitEvaluation,
    getEvaluation,
    refreshConversations
  };

  return (
    <ChatContext.Provider value={value}>
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = (): ChatContextType => {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
};
