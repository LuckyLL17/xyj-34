import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ConversationList } from '../ConversationList';
import { Conversation } from '@/types';

jest.mock('../ConversationItem', () => ({
  ConversationItem: ({ conversation, isSelected, onClick, role }: any) => (
    <div
      data-testid={`conversation-item-${conversation.id}`}
      data-selected={isSelected}
      data-role={role}
      onClick={onClick}
    >
      {conversation.userName}
    </div>
  ),
}));

jest.mock('@/components/common', () => ({
  EmptyState: ({ title, description }: any) => (
    <div data-testid="empty-state">
      <span>{title}</span>
      <span>{description}</span>
    </div>
  ),
}));

const mockConversations: Conversation[] = [
  {
    id: 'conv-1',
    userId: 'user-1',
    userName: '用户1',
    agentId: 'agent-1',
    agentName: '客服1',
    status: 'active',
    startedAt: new Date(),
    unreadCount: 2,
  },
  {
    id: 'conv-2',
    userId: 'user-2',
    userName: '用户2',
    agentId: 'agent-1',
    agentName: '客服1',
    status: 'active',
    startedAt: new Date(),
    unreadCount: 0,
  },
];

describe('ConversationList', () => {
  it('should render conversation list with title', () => {
    render(
      <ConversationList
        conversations={mockConversations}
        onSelectConversation={jest.fn()}
        role="agent"
      />
    );

    expect(screen.getByText('会话列表')).toBeInTheDocument();
  });

  it('should display conversation count', () => {
    render(
      <ConversationList
        conversations={mockConversations}
        onSelectConversation={jest.fn()}
        role="agent"
      />
    );

    expect(screen.getByText('2 个会话')).toBeInTheDocument();
  });

  it('should render empty state when no conversations', () => {
    render(
      <ConversationList
        conversations={[]}
        onSelectConversation={jest.fn()}
        role="agent"
      />
    );

    expect(screen.getByTestId('empty-state')).toBeInTheDocument();
    expect(screen.getByText('暂无会话')).toBeInTheDocument();
  });

  it('should show agent-specific empty state description', () => {
    render(
      <ConversationList
        conversations={[]}
        onSelectConversation={jest.fn()}
        role="agent"
      />
    );

    expect(screen.getByText('当有用户发起咨询时，会话会显示在这里')).toBeInTheDocument();
  });

  it('should show user-specific empty state description', () => {
    render(
      <ConversationList
        conversations={[]}
        onSelectConversation={jest.fn()}
        role="user"
      />
    );

    expect(screen.getByText('开始与客服的对话吧')).toBeInTheDocument();
  });

  it('should call onSelectConversation when conversation item clicked', () => {
    const onSelect = jest.fn();
    render(
      <ConversationList
        conversations={mockConversations}
        onSelectConversation={onSelect}
        role="agent"
      />
    );

    fireEvent.click(screen.getByTestId('conversation-item-conv-1'));
    expect(onSelect).toHaveBeenCalledWith('conv-1');
  });

  it('should highlight selected conversation', () => {
    render(
      <ConversationList
        conversations={mockConversations}
        selectedConversationId="conv-1"
        onSelectConversation={jest.fn()}
        role="agent"
      />
    );

    expect(screen.getByTestId('conversation-item-conv-1')).toHaveAttribute('data-selected', 'true');
    expect(screen.getByTestId('conversation-item-conv-2')).toHaveAttribute('data-selected', 'false');
  });

  it('should use custom title', () => {
    render(
      <ConversationList
        conversations={mockConversations}
        onSelectConversation={jest.fn()}
        role="agent"
        title="自定义标题"
      />
    );

    expect(screen.getByText('自定义标题')).toBeInTheDocument();
  });

  it('should display 0 conversations count', () => {
    render(
      <ConversationList
        conversations={[]}
        onSelectConversation={jest.fn()}
        role="agent"
      />
    );

    expect(screen.getByText('0 个会话')).toBeInTheDocument();
  });
});
