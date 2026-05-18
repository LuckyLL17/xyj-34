import { Message, TransferRequest, Evaluation, QueueItem } from '@/types';

export type WebSocketEventType = 
  | 'message' 
  | 'conversation_created' 
  | 'conversation_ended'
  | 'transfer_request'
  | 'transfer_accepted'
  | 'transfer_rejected'
  | 'evaluation_created'
  | 'queue_updated'
  | 'agent_status_changed'
  | 'typing'
  | 'error';

export interface WebSocketEvent<T = unknown> {
  type: WebSocketEventType;
  payload: T;
  timestamp: Date;
}

export type WebSocketEventHandler<T = unknown> = (event: WebSocketEvent<T>) => void;

const BROADCAST_CHANNEL_NAME = 'customer-service-chat-channel';

class WebSocketService {
  private eventHandlers: Map<WebSocketEventType, Set<WebSocketEventHandler>> = new Map();
  private isConnected: boolean = false;
  private broadcastChannel: BroadcastChannel | null = null;

  constructor() {
    this.initializeEventHandlers();
    this.initializeBroadcastChannel();
  }

  private initializeEventHandlers(): void {
    const eventTypes: WebSocketEventType[] = [
      'message', 'conversation_created', 'conversation_ended',
      'transfer_request', 'transfer_accepted', 'transfer_rejected',
      'evaluation_created', 'queue_updated', 'agent_status_changed',
      'typing', 'error'
    ];

    eventTypes.forEach(type => {
      this.eventHandlers.set(type, new Set());
    });
  }

  private initializeBroadcastChannel(): void {
    if (typeof BroadcastChannel !== 'undefined') {
      this.broadcastChannel = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
      
      this.broadcastChannel.onmessage = (event) => {
        const { type, payload, timestamp } = event.data;
        if (type && payload && this.eventHandlers.has(type)) {
          const webSocketEvent: WebSocketEvent = {
            type,
            payload,
            timestamp: new Date(timestamp)
          };
          this.triggerHandlers(type, webSocketEvent);
        }
      };
    }
  }

  connect(): Promise<boolean> {
    return new Promise((resolve) => {
      setTimeout(() => {
        this.isConnected = true;
        resolve(true);
      }, 500);
    });
  }

  disconnect(): void {
    this.isConnected = false;
    if (this.broadcastChannel) {
      this.broadcastChannel.close();
      this.broadcastChannel = null;
    }
  }

  getConnectionStatus(): boolean {
    return this.isConnected;
  }

  subscribe<T>(eventType: WebSocketEventType, handler: WebSocketEventHandler<T>): () => void {
    const handlers = this.eventHandlers.get(eventType);
    if (handlers) {
      handlers.add(handler as WebSocketEventHandler);
    }

    return () => {
      const handlers = this.eventHandlers.get(eventType);
      if (handlers) {
        handlers.delete(handler as WebSocketEventHandler);
      }
    };
  }

  private triggerHandlers<T>(eventType: WebSocketEventType, event: WebSocketEvent<T>): void {
    const handlers = this.eventHandlers.get(eventType);
    if (handlers) {
      handlers.forEach(handler => {
        try {
          handler(event);
        } catch (error) {
          console.error('Error in WebSocket event handler:', error);
        }
      });
    }
  }

  emit<T>(eventType: WebSocketEventType, payload: T): void {
    if (!this.isConnected) {
      console.warn('WebSocket is not connected');
      return;
    }

    const event: WebSocketEvent<T> = {
      type: eventType,
      payload,
      timestamp: new Date()
    };

    this.triggerHandlers(eventType, event);

    if (this.broadcastChannel) {
      try {
        this.broadcastChannel.postMessage({
          type: eventType,
          payload: JSON.parse(JSON.stringify(payload)),
          timestamp: event.timestamp.toISOString()
        });
      } catch (error) {
        console.warn('Failed to broadcast message:', error);
      }
    }
  }

  // 快捷方法
  sendMessage(message: Message): void {
    this.emit('message', message);
  }

  sendTransferRequest(request: TransferRequest): void {
    this.emit('transfer_request', request);
  }

  acceptTransfer(requestId: string): void {
    this.emit('transfer_accepted', { requestId });
  }

  rejectTransfer(requestId: string, reason?: string): void {
    this.emit('transfer_rejected', { requestId, reason });
  }

  sendEvaluation(evaluation: Evaluation): void {
    this.emit('evaluation_created', evaluation);
  }

  updateQueue(queue: QueueItem[]): void {
    this.emit('queue_updated', queue);
  }

  sendTyping(conversationId: string, senderName: string): void {
    this.emit('typing', { conversationId, senderName });
  }
}

export const webSocketService = new WebSocketService();
