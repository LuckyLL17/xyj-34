import React from 'react';
import { AgentStatus, ConversationStatus } from '@/types';

type StatusType = AgentStatus | ConversationStatus | 'ended' | 'active';
type StatusSize = 'sm' | 'md';

interface StatusBadgeProps {
  status: StatusType;
  showText?: boolean;
  size?: StatusSize;
  className?: string;
}

const statusConfig: Record<StatusType, { bg: string; text: string; label: string; dotColor: string }> = {
  online: { bg: 'bg-success/10', text: 'text-success', label: '在线', dotColor: 'bg-success' },
  offline: { bg: 'bg-neutral-100', text: 'text-neutral-500', label: '离线', dotColor: 'bg-neutral-400' },
  busy: { bg: 'bg-warning/10', text: 'text-warning', label: '忙碌', dotColor: 'bg-warning' },
  active: { bg: 'bg-success/10', text: 'text-success', label: '进行中', dotColor: 'bg-success' },
  ended: { bg: 'bg-neutral-100', text: 'text-neutral-500', label: '已结束', dotColor: 'bg-neutral-400' },
  transferring: { bg: 'bg-primary/10', text: 'text-primary', label: '转接中', dotColor: 'bg-primary' }
};

const sizeConfig: Record<StatusSize, { dot: string; text: string; padding: string }> = {
  sm: { dot: 'w-1.5 h-1.5', text: 'text-xs', padding: 'px-1.5 py-0.5' },
  md: { dot: 'w-2 h-2', text: 'text-xs', padding: 'px-2 py-0.5' }
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  showText = false,
  size = 'md',
  className = ''
}) => {
  const config = statusConfig[status] || statusConfig.offline;
  const sizeClasses = sizeConfig[size];

  return (
    <span className={`inline-flex items-center gap-1 ${className}`}>
      <span className={`${sizeClasses.dot} rounded-full ${config.dotColor}`} />
      {showText && (
        <span className={`font-medium ${sizeClasses.padding} ${sizeClasses.text} rounded-full ${config.bg} ${config.text}`}>
          {config.label}
        </span>
      )}
    </span>
  );
};
