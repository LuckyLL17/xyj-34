import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { webSocketService, WebSocketEventType, WebSocketEvent, WebSocketEventHandler } from '@/services';

interface WebSocketContextType {
  isConnected: boolean;
  connect: () => Promise<boolean>;
  disconnect: () => void;
  subscribe: <T>(eventType: WebSocketEventType, handler: WebSocketEventHandler<T>) => () => void;
}

const WebSocketContext = createContext<WebSocketContextType | undefined>(undefined);

interface WebSocketProviderProps {
  children: ReactNode;
}

export const WebSocketProvider: React.FC<WebSocketProviderProps> = ({ children }) => {
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const handleConnection = async () => {
      const connected = await webSocketService.connect();
      setIsConnected(connected);
    };

    handleConnection();

    return () => {
      webSocketService.disconnect();
    };
  }, []);

  const connect = async (): Promise<boolean> => {
    const connected = await webSocketService.connect();
    setIsConnected(connected);
    return connected;
  };

  const disconnect = () => {
    webSocketService.disconnect();
    setIsConnected(false);
  };

  const subscribe = <T,>(eventType: WebSocketEventType, handler: WebSocketEventHandler<T>): (() => void) => {
    return webSocketService.subscribe(eventType, handler);
  };

  const value: WebSocketContextType = {
    isConnected,
    connect,
    disconnect,
    subscribe
  };

  return (
    <WebSocketContext.Provider value={value}>
      {children}
    </WebSocketContext.Provider>
  );
};

export const useWebSocket = (): WebSocketContextType => {
  const context = useContext(WebSocketContext);
  if (context === undefined) {
    throw new Error('useWebSocket must be used within a WebSocketProvider');
  }
  return context;
};
