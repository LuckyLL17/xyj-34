import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MessageInput } from '../MessageInput';

jest.mock('@/components/common/Button', () => ({
  Button: ({ onClick, children, disabled }: any) => (
    <button data-testid="button" onClick={onClick} disabled={disabled}>{children}</button>
  )
}));

describe('MessageInput', () => {
  const defaultProps = {
    onSend: jest.fn()
  };

  it('should render textarea', () => {
    render(<MessageInput {...defaultProps} />);
    expect(screen.getByRole('textbox')).toBeInTheDocument();
  });

  it('should call onSend when send button is clicked', () => {
    const onSend = jest.fn();
    render(<MessageInput {...defaultProps} onSend={onSend} />);
    const textarea = screen.getByRole('textbox');
    fireEvent.change(textarea, { target: { value: '测试消息' } });
    fireEvent.click(screen.getByTestId('button'));
    expect(onSend).toHaveBeenCalledWith('测试消息');
  });

  it('should trim content before sending', () => {
    const onSend = jest.fn();
    render(<MessageInput {...defaultProps} onSend={onSend} />);
    const textarea = screen.getByRole('textbox');
    fireEvent.change(textarea, { target: { value: '  测试消息  ' } });
    fireEvent.click(screen.getByTestId('button'));
    expect(onSend).toHaveBeenCalledWith('测试消息');
  });

  it('should not send empty content', () => {
    const onSend = jest.fn();
    render(<MessageInput {...defaultProps} onSend={onSend} />);
    fireEvent.click(screen.getByTestId('button'));
    expect(onSend).not.toHaveBeenCalled();
  });

  it('should not send when disabled', () => {
    const onSend = jest.fn();
    render(<MessageInput {...defaultProps} onSend={onSend} disabled />);
    const textarea = screen.getByRole('textbox');
    fireEvent.change(textarea, { target: { value: '测试消息' } });
    fireEvent.click(screen.getByTestId('button'));
    expect(onSend).not.toHaveBeenCalled();
  });

  it('should render custom placeholder', () => {
    render(<MessageInput {...defaultProps} placeholder="自定义占位符" />);
    expect(screen.getByPlaceholderText('自定义占位符')).toBeInTheDocument();
  });

  it('should call onQuickReplyClick when quick reply button is clicked', () => {
    const onQuickReplyClick = jest.fn();
    render(<MessageInput {...defaultProps} onQuickReplyClick={onQuickReplyClick} />);
    fireEvent.click(screen.getByTitle('快捷回复'));
    expect(onQuickReplyClick).toHaveBeenCalled();
  });

  it('should call onAttachClick when attach button is clicked', () => {
    const onAttachClick = jest.fn();
    render(<MessageInput {...defaultProps} onAttachClick={onAttachClick} />);
    fireEvent.click(screen.getByTitle('添加附件'));
    expect(onAttachClick).toHaveBeenCalled();
  });

  it('should send message on Enter key', () => {
    const onSend = jest.fn();
    render(<MessageInput {...defaultProps} onSend={onSend} />);
    const textarea = screen.getByRole('textbox');
    fireEvent.change(textarea, { target: { value: '测试消息' } });
    fireEvent.keyDown(textarea, { key: 'Enter', shiftKey: false });
    expect(onSend).toHaveBeenCalledWith('测试消息');
  });

  it('should not send message on Shift+Enter', () => {
    const onSend = jest.fn();
    render(<MessageInput {...defaultProps} onSend={onSend} />);
    const textarea = screen.getByRole('textbox');
    fireEvent.change(textarea, { target: { value: '测试消息' } });
    fireEvent.keyDown(textarea, { key: 'Enter', shiftKey: true });
    expect(onSend).not.toHaveBeenCalled();
  });
});
