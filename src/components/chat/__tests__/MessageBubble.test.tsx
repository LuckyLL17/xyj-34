import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MessageBubble } from '../MessageBubble';
import { Message } from '@/types';

jest.mock('@/utils', () => ({
  formatTime: jest.fn(() => '14:30'),
}));

jest.mock('@/components/common', () => ({
  Avatar: ({ name }: { name: string }) => <div data-testid="avatar">{name}</div>,
}));

const baseMessage: Message = {
  id: 'msg-1',
  conversationId: 'conv-1',
  senderId: 'user-1',
  senderName: '用户小明',
  senderType: 'user',
  content: '你好，请问有什么可以帮您？',
  type: 'text',
  timestamp: new Date(),
  isRead: false,
};

describe('MessageBubble', () => {
  it('should render text message content', () => {
    render(<MessageBubble message={baseMessage} isOwn={false} />);

    expect(screen.getByText('你好，请问有什么可以帮您？')).toBeInTheDocument();
  });

  it('should render system message differently', () => {
    const systemMessage: Message = {
      ...baseMessage,
      type: 'system',
      senderType: 'system',
      content: '系统消息：客服已接入',
    };
    render(<MessageBubble message={systemMessage} isOwn={false} />);

    expect(screen.getByText('系统消息：客服已接入')).toBeInTheDocument();
  });

  it('should render sender name', () => {
    render(<MessageBubble message={baseMessage} isOwn={false} />);

    expect(screen.getAllByText('用户小明').length).toBeGreaterThan(0);
  });

  it('should render formatted time', () => {
    render(<MessageBubble message={baseMessage} isOwn={false} />);

    expect(screen.getByText('14:30')).toBeInTheDocument();
  });

  it('should show avatar by default', () => {
    render(<MessageBubble message={baseMessage} isOwn={false} />);

    expect(screen.getByTestId('avatar')).toBeInTheDocument();
  });

  it('should hide avatar when showAvatar is false', () => {
    render(<MessageBubble message={baseMessage} isOwn={false} showAvatar={false} />);

    expect(screen.queryByTestId('avatar')).not.toBeInTheDocument();
  });

  it('should apply own message styling when isOwn is true', () => {
    const { container } = render(<MessageBubble message={baseMessage} isOwn={true} />);

    const bubble = container.querySelector('.bg-primary');
    expect(bubble).toBeInTheDocument();
  });

  it('should apply other message styling when isOwn is false', () => {
    const { container } = render(<MessageBubble message={baseMessage} isOwn={false} />);

    const bubble = container.querySelector('.bg-white');
    expect(bubble).toBeInTheDocument();
  });

  it('should preserve whitespace in message content', () => {
    const multilineMessage: Message = {
      ...baseMessage,
      content: '第一行\n第二行\n第三行',
    };
    const { container } = render(<MessageBubble message={multilineMessage} isOwn={false} />);
    const paragraph = container.querySelector('.whitespace-pre-wrap');
    expect(paragraph?.textContent).toContain('第一行');
    expect(paragraph?.textContent).toContain('第二行');
    expect(paragraph?.textContent).toContain('第三行');
  });

  it('should render system message without avatar', () => {
    const systemMessage: Message = {
      ...baseMessage,
      type: 'system',
      senderType: 'system',
      content: '系统消息',
    };
    render(<MessageBubble message={systemMessage} isOwn={false} />);

    expect(screen.queryByTestId('avatar')).not.toBeInTheDocument();
  });
});
