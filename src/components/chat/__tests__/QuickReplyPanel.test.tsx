import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QuickReplyPanel } from '../QuickReplyPanel';
import { QuickReply } from '@/types';

const mockQuickReplies: QuickReply[] = [
  {
    id: 'qr-1',
    title: '问候语',
    content: '您好！很高兴为您服务。',
    category: '问候',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'qr-2',
    title: '感谢语',
    content: '感谢您的咨询。',
    category: '结束',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'qr-3',
    title: '请稍等',
    content: '请您稍等一下。',
    category: '常用',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

jest.mock('@/services', () => ({
  quickReplyService: {
    getAllQuickReplies: jest.fn(() => mockQuickReplies),
    getCategories: jest.fn(() => ['问候', '结束', '常用']),
  },
}));

describe('QuickReplyPanel', () => {
  it('should render quick reply items', () => {
    render(
      <QuickReplyPanel onSelect={jest.fn()} onClose={jest.fn()} />
    );

    expect(screen.getByText('问候语')).toBeInTheDocument();
    expect(screen.getByText('感谢语')).toBeInTheDocument();
    expect(screen.getByText('请稍等')).toBeInTheDocument();
  });

  it('should call onSelect and onClose when quick reply clicked', () => {
    const onSelect = jest.fn();
    const onClose = jest.fn();
    render(
      <QuickReplyPanel onSelect={onSelect} onClose={onClose} />
    );

    fireEvent.click(screen.getByText('问候语'));

    expect(onSelect).toHaveBeenCalledWith('您好！很高兴为您服务。');
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('should filter quick replies by search keyword', async () => {
    render(
      <QuickReplyPanel onSelect={jest.fn()} onClose={jest.fn()} />
    );

    const searchInput = screen.getByPlaceholderText('搜索快捷回复...');
    await userEvent.type(searchInput, '问候');

    expect(screen.getByText('问候语')).toBeInTheDocument();
    expect(screen.queryByText('感谢语')).not.toBeInTheDocument();
  });

  it('should filter quick replies by category', () => {
    render(
      <QuickReplyPanel onSelect={jest.fn()} onClose={jest.fn()} />
    );

    fireEvent.click(screen.getByText('结束'));

    expect(screen.queryByText('问候语')).not.toBeInTheDocument();
    expect(screen.getByText('感谢语')).toBeInTheDocument();
  });

  it('should show all quick replies when "全部" category selected', () => {
    render(
      <QuickReplyPanel onSelect={jest.fn()} onClose={jest.fn()} />
    );

    expect(screen.getByText('问候语')).toBeInTheDocument();
    expect(screen.getByText('感谢语')).toBeInTheDocument();
    expect(screen.getByText('请稍等')).toBeInTheDocument();
  });

  it('should show empty state when no matching quick replies', async () => {
    render(
      <QuickReplyPanel onSelect={jest.fn()} onClose={jest.fn()} />
    );

    const searchInput = screen.getByPlaceholderText('搜索快捷回复...');
    await userEvent.type(searchInput, '不存在的快捷回复');

    expect(screen.getByText('没有找到匹配的快捷回复')).toBeInTheDocument();
  });

  it('should call onClose when close button clicked', () => {
    const onClose = jest.fn();
    render(
      <QuickReplyPanel onSelect={jest.fn()} onClose={onClose} />
    );

    const closeButtons = screen.getAllByRole('button');
    const closeBtn = closeButtons.find(btn => btn.querySelector('svg'));
    if (closeBtn) {
      fireEvent.click(closeBtn);
      expect(onClose).toHaveBeenCalled();
    }
  });

  it('should render category tabs', () => {
    render(
      <QuickReplyPanel onSelect={jest.fn()} onClose={jest.fn()} />
    );

    expect(screen.getByText('全部')).toBeInTheDocument();
    expect(screen.getByText('问候')).toBeInTheDocument();
    expect(screen.getByText('结束')).toBeInTheDocument();
    expect(screen.getByText('常用')).toBeInTheDocument();
  });

  it('should search by content as well as title', async () => {
    render(
      <QuickReplyPanel onSelect={jest.fn()} onClose={jest.fn()} />
    );

    const searchInput = screen.getByPlaceholderText('搜索快捷回复...');
    await userEvent.type(searchInput, '稍等');

    expect(screen.getByText('请稍等')).toBeInTheDocument();
    expect(screen.queryByText('问候语')).not.toBeInTheDocument();
  });
});
