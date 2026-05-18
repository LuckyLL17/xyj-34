import React from 'react';
import { Conversation } from '@/types';
import { formatRelativeTime } from '@/utils';
import { Avatar, StatusBadge } from '@/components/common';

interface ConversationItemProps {
  conversation: Conversation;
  isSelected: boolean;
  onClick: () => void;
  role: 'user' | 'agent';
}

export const ConversationItem: React.FC<ConversationItemProps> = ({
  conversation,
  isSelected,
  onClick,
  role
}) => {
  const displayName = role === 'agent' ? conversation.userName : conversation.agentName;
  const displayAvatar = role === 'agent' ? conversation.userAvatar : conversation.agentAvatar;
  const status = role === 'agent' ? 'active' : conversation.agentName ? 'online' : 'offline';

  return (
    <button
      onClick={onClick}
      className={`
        w-full p-3 flex items-start gap-3 text-left
        transition-all duration-200 rounded-lg
        ${isSelected
          ? 'bg-primary/10 border-l-4 border-primary'
          : 'hover:bg-neutral-50 border-l-4 border-transparent'
        }
      `}
    >
      <div className="relative flex-shrink-0">
        <Avatar src={displayAvatar} name={displayName} size="md" />
        {role === 'user' && (
          <div className="absolute -bottom-0.5 -right-0.5">
            <StatusBadge status={conversation.status === 'active' ? 'online' : 'offline'} size="sm" />
          </div>
        )}
      </div>
      
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-1">
          <span className="font-medium text-neutral-900 truncate">{displayName}</span>
          {conversation.lastMessage && (
            <span className="text-xs text-neutral-400 flex-shrink-0 ml-2">
              {formatRelativeTime(conversation.lastMessage.timestamp)}
            </span>
          )}
        </div>
        
        <div className="flex items-center justify-between">
          <p className="text-sm text-neutral-500 truncate">
            {conversation.lastMessage?.content || '暂无消息'}
          </p>
          {conversation.unreadCount > 0 && (
            <span className="flex-shrink-0 ml-2 min-w-[20px] h-5 px-1.5 bg-primary text-white text-xs font-medium rounded-full flex items-center justify-center">
              {conversation.unreadCount > 99 ? '99+' : conversation.unreadCount}
            </span>
          )}
        </div>
      </div>
    </button>
  );
};
