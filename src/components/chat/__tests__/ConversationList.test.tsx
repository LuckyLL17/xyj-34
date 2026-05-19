import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { ConversationList } from '../ConversationList';
import { Conversation } from '@/types';

jest.mock('../ConversationItem', () => ({
  ConversationItem: ({ conversation, onClick }: any) => (
    <div data-testid={`conversation-item-${conversation.id}`} onClick={onClick} />
  )
}));

jest.mock('@/components/common/EmptyState', () => ({
  EmptyState: ({ title }: { title: string }) => <div data-testid="empty-state">{title}</div>
}));

const createMockConversation = (id: string, overrides: Partial<Conversation> = {}): Conversation => ({
  id,
  userId: 'user-' + id,
  userName: '用户' + id,
  userAvatar: undefined,
  agentId: 'agent-' + id,
  agentName: '客服' + id,
  agentAvatar: undefined,
  status: 'active',
  startedAt: new Date('2024-01-15T10:00:00'),
  endedAt: undefined,
  lastMessage: {
    content: '你好',
    timestamp: new Date('2024-01-15T10:30:00'),
    senderType: 'user'
  },
  unreadCount: 0,
  evaluationId: undefined,
  ...overrides
});

describe('ConversationList', () => {
  it('should render empty state when no conversations', () => {
    render(
      <ConversationList
        conversations={[]}
        onSelectConversation={jest.fn()}
        role="user"
      />
    );
    expect(screen.getByTestId('empty-state')).toBeInTheDocument();
  });

  it('should render conversations', () => {
    const conversations = [
      createMockConversation('1'),
      createMockConversation('2')
    ];
    render(
      <ConversationList
        conversations={conversations}
        onSelectConversation={jest.fn()}
        role="user"
      />
    );
    expect(screen.getByTestId('conversation-item-1')).toBeInTheDocument();
    expect(screen.getByTestId('conversation-item-2')).toBeInTheDocument();
  });

  it('should show conversation count', () => {
    const conversations = [
      createMockConversation('1'),
      createMockConversation('2'),
      createMockConversation('3')
    ];
    render(
      <ConversationList
        conversations={conversations}
        onSelectConversation={jest.fn()}
        role="user"
      />
    );
    expect(screen.getByText('3 个会话')).toBeInTheDocument();
  });

  it('should display agent-specific empty description', () => {
    render(
      <ConversationList
        conversations={[]}
        onSelectConversation={jest.fn()}
        role="agent"
      />
    );
    expect(screen.getByText('暂无会话')).toBeInTheDocument();
  });

  it('should use custom title', () => {
    render(
      <ConversationList
        conversations={[]}
        onSelectConversation={jest.fn()}
        role="user"
        title="自定义标题"
      />
    );
    expect(screen.getByText('自定义标题')).toBeInTheDocument();
  });
});
