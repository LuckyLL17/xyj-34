import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { EvaluationModal } from '../EvaluationModal';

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
      data-disabled={disabled}
    >
      {children}
    </button>
  ),
}));

describe('EvaluationModal', () => {
  const getStarButtons = () => {
    return screen.getAllByRole('button').filter(
      btn => btn.querySelector('svg') && !btn.dataset.testid
    );
  };

  it('should render when isOpen is true', () => {
    render(
      <EvaluationModal
        isOpen={true}
        onClose={jest.fn()}
        onSubmit={jest.fn()}
        agentName="客服小明"
      />
    );

    expect(screen.getByTestId('modal')).toBeInTheDocument();
  });

  it('should not render when isOpen is false', () => {
    render(
      <EvaluationModal
        isOpen={false}
        onClose={jest.fn()}
        onSubmit={jest.fn()}
        agentName="客服小明"
      />
    );

    expect(screen.queryByTestId('modal')).not.toBeInTheDocument();
  });

  it('should display agent name in invite mode', () => {
    render(
      <EvaluationModal
        isOpen={true}
        onClose={jest.fn()}
        onSubmit={jest.fn()}
        agentName="客服小明"
        isInvite={true}
      />
    );

    expect(screen.getByText(/客服小明/)).toBeInTheDocument();
  });

  it('should display rating description when rating is selected', () => {
    render(
      <EvaluationModal
        isOpen={true}
        onClose={jest.fn()}
        onSubmit={jest.fn()}
        agentName="客服小明"
      />
    );

    const starButtons = getStarButtons();
    fireEvent.click(starButtons[0]);

    expect(screen.getByText('非常不满意')).toBeInTheDocument();
  });

  it('should call onSubmit with rating when submit button clicked', () => {
    const onSubmit = jest.fn();
    const onClose = jest.fn();
    render(
      <EvaluationModal
        isOpen={true}
        onClose={onClose}
        onSubmit={onSubmit}
        agentName="客服小明"
      />
    );

    const starButtons = getStarButtons();
    fireEvent.click(starButtons[4]);

    const submitBtn = screen.getByText('提交评价');
    fireEvent.click(submitBtn);

    expect(onSubmit).toHaveBeenCalledWith(5, undefined);
    expect(onClose).toHaveBeenCalled();
  });

  it('should call onSubmit with rating and comment', () => {
    const onSubmit = jest.fn();
    const onClose = jest.fn();
    render(
      <EvaluationModal
        isOpen={true}
        onClose={onClose}
        onSubmit={onSubmit}
        agentName="客服小明"
      />
    );

    const starButtons = getStarButtons();
    fireEvent.click(starButtons[3]);

    const textarea = screen.getByPlaceholderText('请输入您的评价内容...');
    fireEvent.change(textarea, { target: { value: '服务很好' } });

    const submitBtn = screen.getByText('提交评价');
    fireEvent.click(submitBtn);

    expect(onSubmit).toHaveBeenCalledWith(4, '服务很好');
  });

  it('should disable submit button when no rating selected', () => {
    render(
      <EvaluationModal
        isOpen={true}
        onClose={jest.fn()}
        onSubmit={jest.fn()}
        agentName="客服小明"
      />
    );

    const submitBtn = screen.getByText('提交评价');
    expect(submitBtn).toBeDisabled();
  });

  it('should show invite-specific title', () => {
    render(
      <EvaluationModal
        isOpen={true}
        onClose={jest.fn()}
        onSubmit={jest.fn()}
        agentName="客服小明"
        isInvite={true}
      />
    );

    expect(screen.getByTestId('modal')).toHaveAttribute('data-title', '服务评价邀请');
  });

  it('should show normal title', () => {
    render(
      <EvaluationModal
        isOpen={true}
        onClose={jest.fn()}
        onSubmit={jest.fn()}
        agentName="客服小明"
        isInvite={false}
      />
    );

    expect(screen.getByTestId('modal')).toHaveAttribute('data-title', '服务评价');
  });

  it('should show "稍后评价" button in invite mode', () => {
    render(
      <EvaluationModal
        isOpen={true}
        onClose={jest.fn()}
        onSubmit={jest.fn()}
        agentName="客服小明"
        isInvite={true}
      />
    );

    expect(screen.getByText('稍后评价')).toBeInTheDocument();
  });

  it('should call onClose when modal close clicked', () => {
    const onClose = jest.fn();
    render(
      <EvaluationModal
        isOpen={true}
        onClose={onClose}
        onSubmit={jest.fn()}
        agentName="客服小明"
      />
    );

    fireEvent.click(screen.getByTestId('modal-close'));
    expect(onClose).toHaveBeenCalled();
  });

  it('should display all rating descriptions', () => {
    render(
      <EvaluationModal
        isOpen={true}
        onClose={jest.fn()}
        onSubmit={jest.fn()}
        agentName="客服小明"
      />
    );

    const starButtons = getStarButtons();
    
    fireEvent.click(starButtons[0]);
    expect(screen.getByText('非常不满意')).toBeInTheDocument();

    fireEvent.click(starButtons[1]);
    expect(screen.getByText('不满意')).toBeInTheDocument();

    fireEvent.click(starButtons[2]);
    expect(screen.getByText('一般')).toBeInTheDocument();

    fireEvent.click(starButtons[3]);
    expect(screen.getByText('满意')).toBeInTheDocument();

    fireEvent.click(starButtons[4]);
    expect(screen.getByText('非常满意')).toBeInTheDocument();
  });
});
