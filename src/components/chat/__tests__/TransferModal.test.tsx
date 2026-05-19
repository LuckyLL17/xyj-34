import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { TransferModal } from '../TransferModal';
import { Agent } from '@/types';

const mockAgents: Agent[] = [
  {
    id: 'agent-2',
    name: '客服小红',
    avatar: 'https://example.com/agent2.png',
    status: 'online',
    maxConversations: 3,
    currentConversations: 1,
    createdAt: new Date(),
  },
  {
    id: 'agent-3',
    name: '客服小刚',
    avatar: 'https://example.com/agent3.png',
    status: 'offline',
    maxConversations: 3,
    currentConversations: 0,
    createdAt: new Date(),
  },
  {
    id: 'agent-4',
    name: '客服小李',
    avatar: 'https://example.com/agent4.png',
    status: 'online',
    maxConversations: 3,
    currentConversations: 2,
    createdAt: new Date(),
  },
];

jest.mock('@/services', () => ({
  dataStore: {
    getAgents: jest.fn(() => mockAgents),
  },
}));

jest.mock('@/components/common', () => ({
  Modal: ({ isOpen, onClose, title, children, footer }: any) => 
    isOpen ? (
      <div data-testid="modal" data-title={title}>
        <button data-testid="modal-close" onClick={onClose}>关闭</button>
        <div data-testid="modal-body">{children}</div>
        <div data-testid="modal-footer">{footer}</div>
      </div>
    ) : null,
  Button: ({ children, onClick, disabled, variant }: any) => (
    <button 
      onClick={onClick} 
      disabled={disabled} 
      data-testid={`btn-${variant}`}
    >
      {children}
    </button>
  ),
  Input: ({ placeholder, value, onChange }: any) => (
    <input 
      placeholder={placeholder} 
      value={value} 
      onChange={onChange} 
      data-testid="search-input"
    />
  ),
  Avatar: ({ name }: any) => <div data-testid="avatar">{name}</div>,
  StatusBadge: ({ status }: any) => <div data-testid="status-badge">{status}</div>,
}));

describe('TransferModal', () => {
  const getAgentButtons = () => {
    return screen.getAllByRole('button').filter(
      btn => btn.closest('[data-testid="modal-body"]') && 
             btn.querySelector('[data-testid="avatar"]')
    );
  };

  it('should render when isOpen is true', () => {
    render(
      <TransferModal
        isOpen={true}
        onClose={jest.fn()}
        onTransfer={jest.fn()}
        currentAgentId="agent-1"
      />
    );

    expect(screen.getByTestId('modal')).toBeInTheDocument();
  });

  it('should not render when isOpen is false', () => {
    render(
      <TransferModal
        isOpen={false}
        onClose={jest.fn()}
        onTransfer={jest.fn()}
        currentAgentId="agent-1"
      />
    );

    expect(screen.queryByTestId('modal')).not.toBeInTheDocument();
  });

  it('should display only online agents excluding current agent', () => {
    render(
      <TransferModal
        isOpen={true}
        onClose={jest.fn()}
        onTransfer={jest.fn()}
        currentAgentId="agent-1"
      />
    );

    const agentButtons = getAgentButtons();
    expect(agentButtons.length).toBe(2);
  });

  it('should call onTransfer with agent details when transfer confirmed', () => {
    const onTransfer = jest.fn();
    const onClose = jest.fn();
    render(
      <TransferModal
        isOpen={true}
        onClose={onClose}
        onTransfer={onTransfer}
        currentAgentId="agent-1"
      />
    );

    const agentButtons = getAgentButtons();
    fireEvent.click(agentButtons[0]);

    const confirmBtn = screen.getByText('确认转接');
    fireEvent.click(confirmBtn);

    expect(onTransfer).toHaveBeenCalledWith('agent-2', '客服小红', undefined);
    expect(onClose).toHaveBeenCalled();
  });

  it('should disable confirm button when no agent selected', () => {
    render(
      <TransferModal
        isOpen={true}
        onClose={jest.fn()}
        onTransfer={jest.fn()}
        currentAgentId="agent-1"
      />
    );

    const confirmBtn = screen.getByText('确认转接');
    expect(confirmBtn).toBeDisabled();
  });

  it('should filter agents by search keyword', () => {
    render(
      <TransferModal
        isOpen={true}
        onClose={jest.fn()}
        onTransfer={jest.fn()}
        currentAgentId="agent-1"
      />
    );

    const searchInput = screen.getByTestId('search-input');
    fireEvent.change(searchInput, { target: { value: '小红' } });

    const agentButtons = getAgentButtons();
    expect(agentButtons.length).toBe(1);
  });

  it('should show empty state when no matching agents', () => {
    render(
      <TransferModal
        isOpen={true}
        onClose={jest.fn()}
        onTransfer={jest.fn()}
        currentAgentId="agent-1"
      />
    );

    const searchInput = screen.getByTestId('search-input');
    fireEvent.change(searchInput, { target: { value: '不存在的客服' } });

    expect(screen.getByText('没有找到匹配的客服')).toBeInTheDocument();
  });

  it('should include reason when transferring', () => {
    const onTransfer = jest.fn();
    render(
      <TransferModal
        isOpen={true}
        onClose={jest.fn()}
        onTransfer={onTransfer}
        currentAgentId="agent-1"
      />
    );

    const agentButtons = getAgentButtons();
    fireEvent.click(agentButtons[0]);

    const textarea = screen.getByPlaceholderText('请输入转接原因...');
    fireEvent.change(textarea, { target: { value: '需要专业客服' } });

    fireEvent.click(screen.getByText('确认转接'));

    expect(onTransfer).toHaveBeenCalledWith('agent-2', '客服小红', '需要专业客服');
  });

  it('should call onClose when cancel clicked', () => {
    const onClose = jest.fn();
    render(
      <TransferModal
        isOpen={true}
        onClose={onClose}
        onTransfer={jest.fn()}
        currentAgentId="agent-1"
      />
    );

    fireEvent.click(screen.getByText('取消'));
    expect(onClose).toHaveBeenCalled();
  });

  it('should show empty state when no available agents', () => {
    const { dataStore } = require('@/services');
    (dataStore.getAgents as jest.Mock).mockReturnValueOnce([
      { ...mockAgents[0], status: 'offline' },
      { ...mockAgents[1], status: 'offline' },
    ]);

    render(
      <TransferModal
        isOpen={true}
        onClose={jest.fn()}
        onTransfer={jest.fn()}
        currentAgentId="agent-1"
      />
    );

    expect(screen.getByText('暂无其他在线客服')).toBeInTheDocument();
  });

  it('should select different agents', () => {
    const onTransfer = jest.fn();
    render(
      <TransferModal
        isOpen={true}
        onClose={jest.fn()}
        onTransfer={onTransfer}
        currentAgentId="agent-1"
      />
    );

    const agentButtons = getAgentButtons();
    fireEvent.click(agentButtons[1]);

    fireEvent.click(screen.getByText('确认转接'));

    expect(onTransfer).toHaveBeenCalledWith('agent-4', '客服小李', undefined);
  });

  it('should highlight selected agent', () => {
    render(
      <TransferModal
        isOpen={true}
        onClose={jest.fn()}
        onTransfer={jest.fn()}
        currentAgentId="agent-1"
      />
    );

    const agentButtons = getAgentButtons();
    fireEvent.click(agentButtons[0]);

    expect(agentButtons[0].className).toContain('bg-primary');
  });
});
