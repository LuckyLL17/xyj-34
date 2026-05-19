import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { QueueStatus } from '../QueueStatus';
import { QueueItem } from '@/types';

jest.mock('@/services', () => ({
  queueService: {
    formatWaitTime: jest.fn((seconds: number) => {
      if (seconds < 60) return '小于1分钟';
      if (seconds < 3600) return `约${Math.ceil(seconds / 60)}分钟`;
      return `约${Math.floor(seconds / 3600)}小时${Math.ceil((seconds % 3600) / 60)}分钟`;
    }),
  },
}));

jest.mock('@/components/common', () => ({
  Button: ({ children, onClick }: any) => (
    <button onClick={onClick} data-testid="leave-btn">{children}</button>
  ),
  Spinner: () => <div data-testid="spinner" />,
}));

const mockQueueItem: QueueItem = {
  id: 'queue-1',
  userId: 'user-1',
  userName: '测试用户',
  position: 3,
  joinedAt: new Date(),
  estimatedWaitTime: 600,
};

describe('QueueStatus', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should render queue position', () => {
    render(<QueueStatus queueItem={mockQueueItem} onLeave={jest.fn()} />);

    expect(screen.getByText('3')).toBeInTheDocument();
  });

  it('should render estimated wait time', () => {
    render(<QueueStatus queueItem={mockQueueItem} onLeave={jest.fn()} />);

    expect(screen.getByText('约10分钟')).toBeInTheDocument();
  });

  it('should render elapsed time starting at 00:00', () => {
    render(<QueueStatus queueItem={mockQueueItem} onLeave={jest.fn()} />);

    expect(screen.getByText('00:00')).toBeInTheDocument();
  });

  it('should update elapsed time every second', () => {
    render(<QueueStatus queueItem={mockQueueItem} onLeave={jest.fn()} />);

    act(() => {
      jest.advanceTimersByTime(3000);
    });

    expect(screen.getByText('00:03')).toBeInTheDocument();
  });

  it('should call onLeave when leave button clicked', () => {
    const onLeave = jest.fn();
    render(<QueueStatus queueItem={mockQueueItem} onLeave={onLeave} />);

    fireEvent.click(screen.getByTestId('leave-btn'));
    expect(onLeave).toHaveBeenCalledTimes(1);
  });

  it('should show waiting text', () => {
    render(<QueueStatus queueItem={mockQueueItem} onLeave={jest.fn()} />);

    expect(screen.getByText('正在等待客服接入')).toBeInTheDocument();
  });

  it('should handle queue item without estimatedWaitTime', () => {
    const itemNoWait: QueueItem = {
      ...mockQueueItem,
      estimatedWaitTime: undefined,
    };
    render(<QueueStatus queueItem={itemNoWait} onLeave={jest.fn()} />);

    expect(screen.getByText('--')).toBeInTheDocument();
  });

  it('should format elapsed time with minutes correctly', () => {
    render(<QueueStatus queueItem={mockQueueItem} onLeave={jest.fn()} />);

    act(() => {
      jest.advanceTimersByTime(65000);
    });

    expect(screen.getByText('01:05')).toBeInTheDocument();
  });

  it('should clear timer on unmount', () => {
    const { unmount } = render(
      <QueueStatus queueItem={mockQueueItem} onLeave={jest.fn()} />
    );

    unmount();

    act(() => {
      jest.advanceTimersByTime(5000);
    });
  });
});
