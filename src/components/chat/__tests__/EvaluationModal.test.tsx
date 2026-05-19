import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { EvaluationModal } from '../EvaluationModal';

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

describe('EvaluationModal', () => {
  const defaultProps = {
    isOpen: true,
    onClose: jest.fn(),
    onSubmit: jest.fn(),
    agentName: '客服A'
  };

  it('should render modal title', () => {
    render(<EvaluationModal {...defaultProps} />);
    expect(screen.getByTestId('modal-title')).toHaveTextContent('服务评价');
  });

  it('should render agent name in invite mode', () => {
    render(<EvaluationModal {...defaultProps} isInvite />);
    expect(screen.getByTestId('modal-title')).toHaveTextContent('服务评价邀请');
  });

  it('should call onSubmit with rating when submitted', () => {
    const onSubmit = jest.fn();
    render(<EvaluationModal {...defaultProps} onSubmit={onSubmit} />);
    const stars = screen.getAllByRole('button').filter(btn => 
      btn.querySelector('svg')
    );
    fireEvent.click(stars[4]);
    const submitButton = screen.getByTestId('modal-footer').querySelector('button');
    fireEvent.click(submitButton!);
    expect(onSubmit).toHaveBeenCalledWith(5, undefined);
  });

  it('should call onSubmit with comment', () => {
    const onSubmit = jest.fn();
    render(<EvaluationModal {...defaultProps} onSubmit={onSubmit} />);
    const stars = screen.getAllByRole('button').filter(btn => 
      btn.querySelector('svg')
    );
    fireEvent.click(stars[3]);
    fireEvent.change(screen.getByRole('textbox'), { target: { value: '非常满意' } });
    const submitButton = screen.getByTestId('modal-footer').querySelector('button');
    fireEvent.click(submitButton!);
    expect(onSubmit).toHaveBeenCalledWith(4, '非常满意');
  });

  it('should not submit without rating', () => {
    const onSubmit = jest.fn();
    render(<EvaluationModal {...defaultProps} onSubmit={onSubmit} />);
    const submitButton = screen.getByTestId('modal-footer').querySelector('button');
    expect(submitButton).toBeDisabled();
  });

  it('should close modal on close button click', () => {
    const onClose = jest.fn();
    render(<EvaluationModal {...defaultProps} onClose={onClose} />);
    fireEvent.click(screen.getByTestId('modal-close'));
    expect(onClose).toHaveBeenCalled();
  });

  it('should display rating description', () => {
    render(<EvaluationModal {...defaultProps} />);
    const stars = screen.getAllByRole('button').filter(btn => 
      btn.querySelector('svg')
    );
    fireEvent.mouseEnter(stars[2]);
    expect(screen.getByText('一般')).toBeInTheDocument();
  });

  it('should show invite-specific footer', () => {
    render(<EvaluationModal {...defaultProps} isInvite />);
    expect(screen.getByText('稍后评价')).toBeInTheDocument();
  });
});
