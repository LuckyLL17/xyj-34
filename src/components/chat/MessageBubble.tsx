import React from 'react';
import { Message } from '@/types';
import { formatTime } from '@/utils';
import { Avatar } from '@/components/common';

interface MessageBubbleProps {
  message: Message;
  isOwn: boolean;
  showAvatar?: boolean;
  avatarUrl?: string;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  isOwn,
  showAvatar = true,
  avatarUrl
}) => {
  if (message.type === 'system') {
    return (
      <div className="flex justify-center my-4">
        <div className="px-4 py-2 bg-neutral-100 rounded-full text-xs text-neutral-500">
          {message.content}
        </div>
      </div>
    );
  }

  return (
    <div className={`flex gap-3 mb-4 ${isOwn ? 'flex-row-reverse' : ''}`}>
      {showAvatar && (
        <Avatar 
          src={avatarUrl} 
          name={message.senderName} 
          size="sm" 
        />
      )}
      <div className={`flex flex-col max-w-[70%] ${isOwn ? 'items-end' : 'items-start'}`}>
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs text-neutral-500">{message.senderName}</span>
          <span className="text-xs text-neutral-400">{formatTime(message.timestamp)}</span>
        </div>
        <div
          className={`
            px-4 py-2.5 rounded-2xl
            ${isOwn 
              ? 'bg-primary text-white rounded-tr-sm' 
              : 'bg-white text-neutral-900 rounded-tl-sm shadow-sm border border-neutral-100'
            }
          `}
        >
          <p className="text-sm whitespace-pre-wrap break-words">{message.content}</p>
        </div>
      </div>
    </div>
  );
};
