import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MessageBubble } from '../MessageBubble';
import { Message } from '@/types';

jest.mock('@/utils', () => ({
  formatTime: jest.fn(() => '14:30')
}));

jest.mock('@/components/common/Avatar', () => ({
  Avatar: () => <div data-testid="avatar" />
}));

const createMockMessage = (overrides: Partial<Message> = {}): Message => ({
  id: 'msg-1',
  conversationId: 'conv-1',
  senderId: 'user-1',
  senderName: '用户A',
  senderType: 'user',
  content: '你好',
  type: 'text',
  timestamp: new Date('2024-01-15T14:30:00'),
  isRead: false,
  ...overrides
});

describe('MessageBubble', () => {
  it('should render message content', () => {
    const message = createMockMessage();
    render(<MessageBubble message={message} isOwn={false} />);
    expect(screen.getByText('你好')).toBeInTheDocument();
  });

  it('should render sender name', () => {
    const message = createMockMessage();
    render(<MessageBubble message={message} isOwn={false} />);
    expect(screen.getByText('用户A')).toBeInTheDocument();
  });

  it('should render system message differently', () => {
    const message = createMockMessage({ type: 'system', content: '系统消息' });
    render(<MessageBubble message={message} isOwn={false} />);
    expect(screen.getByText('系统消息')).toBeInTheDocument();
  });

  it('should apply own message styles', () => {
    const message = createMockMessage();
    const { container } = render(<MessageBubble message={message} isOwn={true} />);
    expect(container.firstChild).toHaveClass('flex-row-reverse');
  });

  it('should hide avatar when showAvatar is false', () => {
    const message = createMockMessage();
    render(<MessageBubble message={message} isOwn={false} showAvatar={false} />);
    expect(screen.queryByTestId('avatar')).not.toBeInTheDocument();
  });

  it('should show avatar when showAvatar is true', () => {
    const message = createMockMessage();
    render(<MessageBubble message={message} isOwn={false} showAvatar={true} />);
    expect(screen.getByTestId('avatar')).toBeInTheDocument();
  });

  it('should render timestamp', () => {
    const message = createMockMessage();
    render(<MessageBubble message={message} isOwn={false} />);
    expect(screen.getByText('14:30')).toBeInTheDocument();
  });
});
