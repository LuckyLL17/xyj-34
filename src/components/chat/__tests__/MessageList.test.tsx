import React from 'react';
import { render, screen } from '@testing-library/react';
import { MessageList } from '../MessageList';
import { Message } from '@/types';

jest.mock('../MessageBubble', () => ({
  MessageBubble: ({ message, isOwn }: any) => (
    <div data-testid={`message-${message.id}`} data-is-own={isOwn}>
      {message.content}
    </div>
  ),
}));

const mockMessages: Message[] = [
  {
    id: 'msg-1',
    conversationId: 'conv-1',
    senderId: 'user-1',
    senderName: '用户',
    senderType: 'user',
    content: '你好',
    type: 'text',
    timestamp: new Date(),
    isRead: false,
  },
  {
    id: 'msg-2',
    conversationId: 'conv-1',
    senderId: 'agent-1',
    senderName: '客服',
    senderType: 'agent',
    content: '您好，请问有什么可以帮您？',
    type: 'text',
    timestamp: new Date(),
    isRead: false,
  },
];

describe('MessageList', () => {
  it('should render messages', () => {
    render(
      <MessageList messages={mockMessages} currentUserId="user-1" />
    );

    expect(screen.getByTestId('message-msg-1')).toBeInTheDocument();
    expect(screen.getByTestId('message-msg-2')).toBeInTheDocument();
  });

  it('should show empty state when no messages', () => {
    render(
      <MessageList messages={[]} currentUserId="user-1" />
    );

    expect(screen.getByText('暂无消息')).toBeInTheDocument();
  });

  it('should mark own messages correctly', () => {
    render(
      <MessageList messages={mockMessages} currentUserId="user-1" />
    );

    expect(screen.getByTestId('message-msg-1')).toHaveAttribute('data-is-own', 'true');
    expect(screen.getByTestId('message-msg-2')).toHaveAttribute('data-is-own', 'false');
  });

  it('should mark agent messages as own when currentUserId matches', () => {
    render(
      <MessageList messages={mockMessages} currentUserId="agent-1" />
    );

    expect(screen.getByTestId('message-msg-1')).toHaveAttribute('data-is-own', 'false');
    expect(screen.getByTestId('message-msg-2')).toHaveAttribute('data-is-own', 'true');
  });

  it('should render container with scrollable area', () => {
    const { container } = render(
      <MessageList messages={mockMessages} currentUserId="user-1" />
    );

    expect(container.firstChild).toHaveClass('overflow-y-auto');
  });
});
