import React, { useEffect, useRef } from 'react';
import { Message } from '@/types';
import { MessageBubble } from './MessageBubble';

interface MessageListProps {
  messages: Message[];
  currentUserId: string;
  userAvatar?: string;
  agentAvatar?: string;
}

export const MessageList: React.FC<MessageListProps> = ({
  messages,
  currentUserId,
  userAvatar,
  agentAvatar
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <div
      ref={containerRef}
      className="flex-1 overflow-y-auto p-4 bg-neutral-50"
    >
      {messages.length === 0 ? (
        <div className="flex items-center justify-center h-full text-neutral-400">
          <p>暂无消息</p>
        </div>
      ) : (
        <div className="space-y-1">
          {messages.map((message) => {
            const isOwn = message.senderId === currentUserId;
            const avatarUrl = message.senderType === 'user' ? userAvatar : agentAvatar;
            
            return (
              <MessageBubble
                key={message.id}
                message={message}
                isOwn={isOwn}
                avatarUrl={avatarUrl}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};
