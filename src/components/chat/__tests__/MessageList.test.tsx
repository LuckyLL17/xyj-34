import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MessageList } from '../MessageList';
import { Message } from '@/types';

jest.mock('../MessageBubble', () => ({
  MessageBubble: ({ message, isOwn }: any) => (
    <div data-testid={`message-${message.id}`} data-isown={isOwn}>{message.content}</div>
  )
}));

const createMockMessage = (id: string, overrides: Partial<Message> = {}): Message => ({
  id,
  conversationId: 'conv-1',
  senderId: id === '1' ? 'user-1' : 'user-2',
  senderName: id === '1' ? '用户A' : '用户B',
  senderType: 'user',
  content: '消息内容' + id,
  type: 'text',
  timestamp: new Date('2024-01-15T14:30:00'),
  isRead: false,
  ...overrides
});

describe('MessageList', () => {
  it('should render empty state when no messages', () => {
    render(
      <MessageList
        messages={[]}
        currentUserId="user-1"
      />
    );
    expect(screen.getByText('暂无消息')).toBeInTheDocument();
  });

  it('should render messages', () => {
    const messages = [
      createMockMessage('1'),
      createMockMessage('2')
    ];
    render(
      <MessageList
        messages={messages}
        currentUserId="user-1"
      />
    );
    expect(screen.getByTestId('message-1')).toBeInTheDocument();
    expect(screen.getByTestId('message-2')).toBeInTheDocument();
  });

  it('should mark own message correctly', () => {
    const messages = [
      createMockMessage('1', { senderId: 'user-1' }),
      createMockMessage('2', { senderId: 'user-2' })
    ];
    render(
      <MessageList
        messages={messages}
        currentUserId="user-1"
      />
    );
    expect(screen.getByTestId('message-1').getAttribute('data-isown')).toBe('true');
    expect(screen.getByTestId('message-2').getAttribute('data-isown')).toBe('false');
  });
});
