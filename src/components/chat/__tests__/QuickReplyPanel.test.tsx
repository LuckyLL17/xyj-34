import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { QuickReplyPanel } from '../QuickReplyPanel';
import { QuickReply } from '@/types';

jest.mock('@/services', () => ({
  quickReplyService: {
    getAllQuickReplies: jest.fn(() => [
      { id: '1', title: '问候', content: '你好，有什么可以帮您？', category: '问候' },
      { id: '2', title: '退款', content: '请问您需要退款什么商品？', category: '售后' },
      { id: '3', title: '发货', content: '您的订单已发货', category: '订单' }
    ]),
    getCategories: jest.fn(() => ['问候', '售后', '订单'])
  }
}));

const createMockQuickReply = (overrides: Partial<QuickReply> = {}): QuickReply => ({
  id: 'qr-1',
  title: '测试快捷回复',
  content: '这是快捷回复内容',
  category: '通用',
  createdAt: new Date(),
  updatedAt: new Date(),
  ...overrides
});

describe('QuickReplyPanel', () => {
  it('should render quick replies', () => {
    render(
      <QuickReplyPanel
        onSelect={jest.fn()}
        onClose={jest.fn()}
      />
    );
    const quickReplyButtons = screen.getAllByRole('button').filter(btn => 
      btn.querySelector('p')
    );
    expect(quickReplyButtons.length).toBe(3);
  });

  it('should call onSelect when a quick reply is selected', () => {
    const onSelect = jest.fn();
    render(
      <QuickReplyPanel
        onSelect={onSelect}
        onClose={jest.fn()}
      />
    );
    const quickReplyButtons = screen.getAllByRole('button').filter(btn => 
      btn.querySelector('p')
    );
    fireEvent.click(quickReplyButtons[0]);
    expect(onSelect).toHaveBeenCalled();
  });

  it('should filter by category', () => {
    render(
      <QuickReplyPanel
        onSelect={jest.fn()}
        onClose={jest.fn()}
      />
    );
    const categoryButtons = screen.getAllByRole('button').filter(btn => 
      ['问候', '售后', '订单'].includes(btn.textContent || '')
    );
    fireEvent.click(categoryButtons[1]);
    const quickReplyButtons = screen.getAllByRole('button').filter(btn => 
      btn.querySelector('p')
    );
    expect(quickReplyButtons.length).toBe(1);
  });

  it('should close when close button is clicked', () => {
    const onClose = jest.fn();
    render(
      <QuickReplyPanel
        onSelect={jest.fn()}
        onClose={onClose}
      />
    );
    const closeButton = screen.getAllByRole('button')[0];
    fireEvent.click(closeButton);
    expect(onClose).toHaveBeenCalled();
  });
});
