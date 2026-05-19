import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { QueueStatus } from '../QueueStatus';
import { QueueItem } from '@/types';

jest.mock('@/services', () => ({
  queueService: {
    formatWaitTime: jest.fn((seconds: number) => `${seconds}秒`)
  }
}));

jest.mock('@/components/common/Spinner', () => ({
  Spinner: () => <div data-testid="spinner" />
}));

jest.mock('@/components/common/Button', () => ({
  Button: ({ onClick, children }: any) => (
    <button data-testid="button" onClick={onClick}>{children}</button>
  )
}));

const createMockQueueItem = (overrides: Partial<QueueItem> = {}): QueueItem => ({
  id: 'queue-1',
  userId: 'user-1',
  userName: '用户A',
  timestamp: new Date(),
  position: 3,
  estimatedWaitTime: 180,
  ...overrides
});

describe('QueueStatus', () => {
  const defaultProps = {
    queueItem: createMockQueueItem(),
    onLeave: jest.fn()
  };

  it('should render queue position', () => {
    render(<QueueStatus {...defaultProps} />);
    expect(screen.getByText('3')).toBeInTheDocument();
  });

  it('should render estimated wait time', () => {
    render(<QueueStatus {...defaultProps} />);
    expect(screen.getByText('180秒')).toBeInTheDocument();
  });

  it('should call onLeave when leave button is clicked', () => {
    const onLeave = jest.fn();
    render(<QueueStatus {...defaultProps} onLeave={onLeave} />);
    fireEvent.click(screen.getByTestId('button'));
    expect(onLeave).toHaveBeenCalled();
  });

  it('should render spinner', () => {
    render(<QueueStatus {...defaultProps} />);
    expect(screen.getByTestId('spinner')).toBeInTheDocument();
  });

  it('should display waiting message', () => {
    render(<QueueStatus {...defaultProps} />);
    expect(screen.getByText('正在等待客服接入')).toBeInTheDocument();
  });

  it('should display elapsed time', () => {
    render(<QueueStatus {...defaultProps} />);
    expect(screen.getByText('00:00')).toBeInTheDocument();
  });
});
