import React, { useState, useEffect } from 'react';
import { QueueItem } from '@/types';
import { queueService } from '@/services';
import { Button, Spinner } from '@/components/common';

interface QueueStatusProps {
  queueItem: QueueItem;
  onLeave: () => void;
}

export const QueueStatus: React.FC<QueueStatusProps> = ({
  queueItem,
  onLeave
}) => {
  const [waitTime, setWaitTime] = useState<string>('');
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    const updateWaitTime = () => {
      if (queueItem.estimatedWaitTime) {
        setWaitTime(queueService.formatWaitTime(queueItem.estimatedWaitTime));
      }
    };

    updateWaitTime();

    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [queueItem]);

  const formatElapsedTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center bg-neutral-50 p-8">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8 text-center">
        <div className="relative mb-6">
          <div className="w-20 h-20 mx-auto bg-primary/10 rounded-full flex items-center justify-center">
            <svg className="w-10 h-10 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-24 h-24 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
          </div>
        </div>

        <h2 className="text-xl font-semibold text-neutral-900 mb-2">
          正在等待客服接入
        </h2>
        
        <p className="text-neutral-500 mb-8">
          目前客服繁忙，请您耐心等待
        </p>

        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="text-center p-4 bg-neutral-50 rounded-xl">
            <p className="text-2xl font-bold text-primary mb-1">
              {queueItem.position}
            </p>
            <p className="text-xs text-neutral-500">当前排队</p>
          </div>
          
          <div className="text-center p-4 bg-neutral-50 rounded-xl">
            <p className="text-2xl font-bold text-neutral-700 mb-1">
              {waitTime || '--'}
            </p>
            <p className="text-xs text-neutral-500">预计等待</p>
          </div>
          
          <div className="text-center p-4 bg-neutral-50 rounded-xl">
            <p className="text-2xl font-bold text-neutral-700 mb-1">
              {formatElapsedTime(elapsedSeconds)}
            </p>
            <p className="text-xs text-neutral-500">已等待</p>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-center gap-2 text-sm text-neutral-500">
            <Spinner size="sm" />
            <span>正在为您寻找可用的客服...</span>
          </div>
          
          <Button
            variant="secondary"
            size="md"
            onClick={onLeave}
            className="w-full"
          >
            离开队列
          </Button>
        </div>

        <p className="mt-6 text-xs text-neutral-400">
          您也可以稍后再试，感谢您的理解与支持
        </p>
      </div>
    </div>
  );
};
