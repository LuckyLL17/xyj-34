import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { ConversationItem } from '../ConversationItem';
import { Conversation } from '@/types';

jest.mock('@/utils', () => ({
  formatRelativeTime: jest.fn(() => '5分钟前')
}));

jest.mock('@/components/common/Avatar', () => ({
  Avatar: () => <div data-testid="avatar" />
}));

jest.mock('@/components/common/StatusBadge', () => ({
  StatusBadge: ({ status }: { status: string }) => <div data-testid="status-badge">{status}</div>
}));

const createMockConversation = (overrides: Partial<Conversation> = {}): Conversation => ({
  id: 'conv-1',
  userId: 'user-1',
  userName: '用户A',
  userAvatar: undefined,
  agentId: 'agent-1',
  agentName: '客服A',
  agentAvatar: undefined,
  status: 'active',
  startedAt: new Date('2024-01-15T10:00:00'),
  endedAt: undefined,
  lastMessage: {
    content: '你好',
    timestamp: new Date('2024-01-15T10:30:00'),
    senderType: 'user'
  },
  unreadCount: 3,
  evaluationId: undefined,
  ...overrides
});

describe('ConversationItem', () => {
  const defaultProps = {
    conversation: createMockConversation(),
    isSelected: false,
    onClick: jest.fn(),
    role: 'agent' as const
  };

  it('should render user name when role is agent', () => {
    render(<ConversationItem {...defaultProps} />);
    expect(screen.getByText('用户A')).toBeInTheDocument();
  });

  it('should render agent name when role is user', () => {
    render(<ConversationItem {...defaultProps} role="user" />);
    expect(screen.getByText('客服A')).toBeInTheDocument();
  });

  it('should call onClick when clicked', () => {
    const onClick = jest.fn();
    render(<ConversationItem {...defaultProps} onClick={onClick} />);
    fireEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalled();
  });

  it('should display last message', () => {
    render(<ConversationItem {...defaultProps} />);
    expect(screen.getByText('你好')).toBeInTheDocument();
  });

  it('should display unread count', () => {
    render(<ConversationItem {...defaultProps} />);
    expect(screen.getByText('3')).toBeInTheDocument();
  });

  it('should display 99+ for unread count over 99', () => {
    const conversation = createMockConversation({ unreadCount: 100 });
    render(<ConversationItem {...defaultProps} conversation={conversation} />);
    expect(screen.getByText('99+')).toBeInTheDocument();
  });

  it('should display empty message when there is no last message', () => {
    const conversation = createMockConversation({ lastMessage: undefined });
    render(<ConversationItem {...defaultProps} conversation={conversation} />);
    expect(screen.getByText('暂无消息')).toBeInTheDocument();
  });

  it('should apply selected styles when isSelected is true', () => {
    const { container } = render(<ConversationItem {...defaultProps} isSelected />);
    expect(container.firstChild).toHaveClass('bg-primary/10');
  });

  it('should not show status badge for agent role', () => {
    render(<ConversationItem {...defaultProps} role="agent" />);
    expect(screen.queryByTestId('status-badge')).not.toBeInTheDocument();
  });

  it('should show status badge for user role', () => {
    render(<ConversationItem {...defaultProps} role="user" />);
    expect(screen.getByTestId('status-badge')).toBeInTheDocument();
  });
});
