import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MessageInput } from '../MessageInput';

jest.mock('@/components/common', () => ({
  Button: ({ children, onClick, disabled, ...props }: any) => (
    <button onClick={onClick} disabled={disabled} data-testid="send-btn" {...props}>
      {children}
    </button>
  ),
}));

describe('MessageInput', () => {
  it('should render input with placeholder', () => {
    render(<MessageInput onSend={jest.fn()} />);

    expect(screen.getByPlaceholderText('输入消息...')).toBeInTheDocument();
  });

  it('should render with custom placeholder', () => {
    render(<MessageInput onSend={jest.fn()} placeholder="自定义占位符" />);

    expect(screen.getByPlaceholderText('自定义占位符')).toBeInTheDocument();
  });

  it('should call onSend with trimmed content when send button clicked', async () => {
    const onSend = jest.fn();
    render(<MessageInput onSend={onSend} />);

    const textarea = screen.getByPlaceholderText('输入消息...');
    await userEvent.type(textarea, '  你好  ');
    
    const sendBtn = screen.getByTestId('send-btn');
    fireEvent.click(sendBtn);

    expect(onSend).toHaveBeenCalledWith('你好');
  });

  it('should clear input after sending', async () => {
    const onSend = jest.fn();
    render(<MessageInput onSend={onSend} />);

    const textarea = screen.getByPlaceholderText('输入消息...');
    await userEvent.type(textarea, '测试消息');

    const sendBtn = screen.getByTestId('send-btn');
    fireEvent.click(sendBtn);

    expect(textarea).toHaveValue('');
  });

  it('should not call onSend when input is empty', () => {
    const onSend = jest.fn();
    render(<MessageInput onSend={onSend} />);

    const sendBtn = screen.getByTestId('send-btn');
    fireEvent.click(sendBtn);

    expect(onSend).not.toHaveBeenCalled();
  });

  it('should not call onSend when input is only whitespace', async () => {
    const onSend = jest.fn();
    render(<MessageInput onSend={onSend} />);

    const textarea = screen.getByPlaceholderText('输入消息...');
    await userEvent.type(textarea, '   ');

    const sendBtn = screen.getByTestId('send-btn');
    fireEvent.click(sendBtn);

    expect(onSend).not.toHaveBeenCalled();
  });

  it('should disable send button when input is empty', () => {
    render(<MessageInput onSend={jest.fn()} />);

    const sendBtn = screen.getByTestId('send-btn');
    expect(sendBtn).toBeDisabled();
  });

  it('should disable input when disabled prop is true', () => {
    render(<MessageInput onSend={jest.fn()} disabled={true} />);

    const textarea = screen.getByPlaceholderText('输入消息...');
    expect(textarea).toBeDisabled();
  });

  it('should not send when disabled', async () => {
    const onSend = jest.fn();
    render(<MessageInput onSend={onSend} disabled={true} />);

    const textarea = screen.getByPlaceholderText('输入消息...');
    fireEvent.change(textarea, { target: { value: '测试' } });

    const sendBtn = screen.getByTestId('send-btn');
    fireEvent.click(sendBtn);

    expect(onSend).not.toHaveBeenCalled();
  });

  it('should send message on Enter key press', async () => {
    const onSend = jest.fn();
    render(<MessageInput onSend={onSend} />);

    const textarea = screen.getByPlaceholderText('输入消息...');
    await userEvent.type(textarea, '你好{Enter}');

    expect(onSend).toHaveBeenCalledWith('你好');
  });

  it('should not send on Shift+Enter', async () => {
    const onSend = jest.fn();
    render(<MessageInput onSend={onSend} />);

    const textarea = screen.getByPlaceholderText('输入消息...');
    await userEvent.type(textarea, '你好');
    fireEvent.keyDown(textarea, { key: 'Enter', shiftKey: true });

    expect(onSend).not.toHaveBeenCalled();
  });

  it('should render quick reply button when onQuickReplyClick is provided', () => {
    render(
      <MessageInput onSend={jest.fn()} onQuickReplyClick={jest.fn()} />
    );

    const quickReplyBtn = screen.getByTitle('快捷回复');
    expect(quickReplyBtn).toBeInTheDocument();
  });

  it('should render attach button when onAttachClick is provided', () => {
    render(
      <MessageInput onSend={jest.fn()} onAttachClick={jest.fn()} />
    );

    const attachBtn = screen.getByTitle('添加附件');
    expect(attachBtn).toBeInTheDocument();
  });

  it('should call onQuickReplyClick when quick reply button clicked', () => {
    const onQuickReplyClick = jest.fn();
    render(
      <MessageInput onSend={jest.fn()} onQuickReplyClick={onQuickReplyClick} />
    );

    fireEvent.click(screen.getByTitle('快捷回复'));
    expect(onQuickReplyClick).toHaveBeenCalledTimes(1);
  });

  it('should call onAttachClick when attach button clicked', () => {
    const onAttachClick = jest.fn();
    render(
      <MessageInput onSend={jest.fn()} onAttachClick={onAttachClick} />
    );

    fireEvent.click(screen.getByTitle('添加附件'));
    expect(onAttachClick).toHaveBeenCalledTimes(1);
  });
});
