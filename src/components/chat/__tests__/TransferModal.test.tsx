import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { TransferModal } from '../TransferModal';
import { Agent } from '@/types';

jest.mock('@/services', () => ({
  dataStore: {
    getAgents: jest.fn(() => [
      { id: '1', name: '客服A', status: 'online', currentConversations: 2, maxConversations: 5 },
      { id: '2', name: '客服B', status: 'online', currentConversations: 1, maxConversations: 5 },
      { id: '3', name: '客服C', status: 'busy', currentConversations: 5, maxConversations: 5 }
    ])
  }
}));

jest.mock('@/components/common/Modal', () => ({
  Modal: ({ children, onClose, title, footer }: any) => (
    <div data-testid="modal">
      <div data-testid="modal-title">{title}</div>
      <button data-testid="modal-close" onClick={onClose}>Close</button>
      <div data-testid="modal-footer">{footer}</div>
      {children}
    </div>
  )
}));

jest.mock('@/components/common/Button', () => ({
  Button: ({ onClick, children, disabled }: any) => (
    <button data-testid="button" onClick={onClick} disabled={disabled}>{children}</button>
  )
}));

jest.mock('@/components/common/Input', () => ({
  Input: ({ value, onChange, placeholder }: any) => (
    <input 
      data-testid="input" 
      value={value} 
      onChange={onChange} 
      placeholder={placeholder}
    />
  )
}));

jest.mock('@/components/common/Avatar', () => ({
  Avatar: ({ name }: any) => <div data-testid="avatar">{name}</div>
}));

jest.mock('@/components/common/StatusBadge', () => ({
  StatusBadge: ({ status }: any) => <div data-testid="status-badge">{status}</div>
}));

const createMockAgent = (overrides: Partial<Agent> = {}): Agent => ({
  id: 'agent-1',
  name: '客服A',
  avatar: undefined,
  status: 'online',
  currentConversations: 0,
  maxConversations: 5,
  ...overrides
});

describe('TransferModal', () => {
  const defaultProps = {
    isOpen: true,
    onClose: jest.fn(),
    onTransfer: jest.fn(),
    currentAgentId: 'current-1'
  };

  it('should render modal title', () => {
    render(<TransferModal {...defaultProps} />);
    expect(screen.getByTestId('modal-title')).toHaveTextContent('转接会话');
  });

  it('should render available agents', () => {
    render(<TransferModal {...defaultProps} />);
    const agentButtons = screen.getAllByRole('button').filter(btn => 
      btn.querySelector('[data-testid="avatar"]')
    );
    expect(agentButtons.length).toBe(2);
  });

  it('should not show current agent', () => {
    render(<TransferModal {...defaultProps} currentAgentId="1" />);
    const agentButtons = screen.getAllByRole('button').filter(btn => 
      btn.querySelector('[data-testid="avatar"]')
    );
    expect(agentButtons.length).toBe(1);
  });

  it('should call onTransfer with selected agent', () => {
    const onTransfer = jest.fn();
    render(<TransferModal {...defaultProps} onTransfer={onTransfer} />);
    const agentButtons = screen.getAllByRole('button').filter(btn => 
      btn.querySelector('[data-testid="avatar"]')
    );
    fireEvent.click(agentButtons[0]);
    const confirmButton = screen.getByTestId('modal-footer').querySelectorAll('button')[1];
    fireEvent.click(confirmButton);
    expect(onTransfer).toHaveBeenCalled();
  });

  it('should call onTransfer with reason', () => {
    const onTransfer = jest.fn();
    render(<TransferModal {...defaultProps} onTransfer={onTransfer} />);
    const agentButtons = screen.getAllByRole('button').filter(btn => 
      btn.querySelector('[data-testid="avatar"]')
    );
    fireEvent.click(agentButtons[0]);
    const textareas = screen.getAllByRole('textbox');
    fireEvent.change(textareas[0], { target: { value: '用户要求转接' } });
    const confirmButton = screen.getByTestId('modal-footer').querySelectorAll('button')[1];
    fireEvent.click(confirmButton);
    expect(onTransfer).toHaveBeenCalledWith('1', '客服A', undefined);
  });

  it('should close modal on cancel', () => {
    const onClose = jest.fn();
    render(<TransferModal {...defaultProps} onClose={onClose} />);
    const cancelButton = screen.getByTestId('modal-footer').querySelectorAll('button')[0];
    fireEvent.click(cancelButton);
    expect(onClose).toHaveBeenCalled();
  });

  it('should filter agents by search', () => {
    render(<TransferModal {...defaultProps} />);
    fireEvent.change(screen.getByTestId('input'), { target: { value: 'B' } });
    const agentButtons = screen.getAllByRole('button').filter(btn => 
      btn.querySelector('[data-testid="avatar"]')
    );
    expect(agentButtons.length).toBe(1);
  });
});
