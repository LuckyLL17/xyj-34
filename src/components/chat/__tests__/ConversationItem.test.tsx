import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ConversationItem } from '../ConversationItem';
import { Conversation } from '@/types';

jest.mock('@/utils', () => ({
  formatRelativeTime: jest.fn((date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return '刚刚';
    return `${minutes}分钟前`;
  }),
}));

jest.mock('@/components/common', () => ({
  Avatar: ({ name }: { name: string }) => <div data-testid="avatar">{name}</div>,
  StatusBadge: ({ status }: { status: string }) => <div data-testid="status-badge">{status}</div>,
}));

const mockConversation: Conversation = {
  id: 'conv-1',
  userId: 'user-1',
  userName: '测试用户',
  userAvatar: 'https://example.com/user.png',
  agentId: 'agent-1',
  agentName: '客服小红',
  agentAvatar: 'https://example.com/agent.png',
  status: 'active',
  startedAt: new Date(),
  unreadCount: 3,
  lastMessage: {
    content: '你好，请问有什么可以帮您？',
    timestamp: new Date(),
    senderType: 'agent',
  },
};

describe('ConversationItem', () => {
  it('should render conversation item for agent role', () => {
    render(
      <ConversationItem
        conversation={mockConversation}
        isSelected={false}
        onClick={jest.fn()}
        role="agent"
      />
    );

    expect(screen.getAllByText('测试用户').length).toBeGreaterThan(0);
    expect(screen.getByText('你好，请问有什么可以帮您？')).toBeInTheDocument();
  });

  it('should render conversation item for user role', () => {
    render(
      <ConversationItem
        conversation={mockConversation}
        isSelected={false}
        onClick={jest.fn()}
        role="user"
      />
    );

    expect(screen.getAllByText('客服小红').length).toBeGreaterThan(0);
  });

  it('should call onClick when clicked', () => {
    const onClick = jest.fn();
    render(
      <ConversationItem
        conversation={mockConversation}
        isSelected={false}
        onClick={onClick}
        role="agent"
      />
    );

    fireEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('should show selected state when isSelected is true', () => {
    render(
      <ConversationItem
        conversation={mockConversation}
        isSelected={true}
        onClick={jest.fn()}
        role="agent"
      />
    );

    const button = screen.getByRole('button');
    expect(button.className).toContain('bg-primary');
  });

  it('should show unread count badge', () => {
    render(
      <ConversationItem
        conversation={mockConversation}
        isSelected={false}
        onClick={jest.fn()}
        role="agent"
      />
    );

    expect(screen.getByText('3')).toBeInTheDocument();
  });

  it('should show "99+" for unread count over 99', () => {
    const convWithHighUnread = {
      ...mockConversation,
      unreadCount: 150,
    };
    render(
      <ConversationItem
        conversation={convWithHighUnread}
        isSelected={false}
        onClick={jest.fn()}
        role="agent"
      />
    );

    expect(screen.getByText('99+')).toBeInTheDocument();
  });

  it('should not show unread count badge when unreadCount is 0', () => {
    const convWithNoUnread = {
      ...mockConversation,
      unreadCount: 0,
    };
    render(
      <ConversationItem
        conversation={convWithNoUnread}
        isSelected={false}
        onClick={jest.fn()}
        role="agent"
      />
    );

    expect(screen.queryByText('99+')).not.toBeInTheDocument();
    expect(screen.queryByText('0')).not.toBeInTheDocument();
  });

  it('should show "暂无消息" when no lastMessage', () => {
    const convNoMsg = {
      ...mockConversation,
      lastMessage: undefined,
    };
    render(
      <ConversationItem
        conversation={convNoMsg}
        isSelected={false}
        onClick={jest.fn()}
        role="agent"
      />
    );

    expect(screen.getByText('暂无消息')).toBeInTheDocument();
  });
});
