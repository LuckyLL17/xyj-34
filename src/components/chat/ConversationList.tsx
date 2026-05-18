import React from 'react';
import { Conversation } from '@/types';
import { ConversationItem } from './ConversationItem';
import { EmptyState } from '@/components/common';

interface ConversationListProps {
  conversations: Conversation[];
  selectedConversationId?: string;
  onSelectConversation: (id: string) => void;
  role: 'user' | 'agent';
  title?: string;
}

export const ConversationList: React.FC<ConversationListProps> = ({
  conversations,
  selectedConversationId,
  onSelectConversation,
  role,
  title = '会话列表'
}) => {
  return (
    <div className="w-80 bg-white border-r border-neutral-200 flex flex-col">
      <div className="px-4 py-3 border-b border-neutral-200">
        <h2 className="text-base font-semibold text-neutral-900">{title}</h2>
        <p className="text-sm text-neutral-500">
          {conversations.length} 个会话
        </p>
      </div>
      
      <div className="flex-1 overflow-y-auto">
        {conversations.length === 0 ? (
          <EmptyState
            icon={
              <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            }
            title="暂无会话"
            description={role === 'agent' 
              ? '当有用户发起咨询时，会话会显示在这里'
              : '开始与客服的对话吧'
            }
          />
        ) : (
          <div className="divide-y divide-neutral-100">
            {conversations.map((conversation) => (
              <ConversationItem
                key={conversation.id}
                conversation={conversation}
                isSelected={selectedConversationId === conversation.id}
                onClick={() => onSelectConversation(conversation.id)}
                role={role}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
