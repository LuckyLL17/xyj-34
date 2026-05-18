import React from 'react';
import { AgentStatus } from '@/types';
import { StatusBadge } from './StatusBadge';

type AvatarSize = 'sm' | 'md' | 'lg' | 'xl';

interface AvatarProps {
  src?: string;
  name: string;
  status?: AgentStatus;
  size?: AvatarSize;
  className?: string;
}

const sizeClasses: Record<AvatarSize, string> = {
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-12 h-12 text-base',
  xl: 'w-16 h-16 text-lg'
};

const statusPositionClasses: Record<AvatarSize, string> = {
  sm: '-bottom-0.5 -right-0.5',
  md: '-bottom-1 -right-1',
  lg: '-bottom-1 -right-1',
  xl: '-bottom-1.5 -right-1.5'
};

const avatarColors = [
  'bg-primary/20 text-primary',
  'bg-success/20 text-success',
  'bg-warning/20 text-warning',
  'bg-purple-500/20 text-purple-500',
  'bg-pink-500/20 text-pink-500',
  'bg-cyan-500/20 text-cyan-500'
];

export const Avatar: React.FC<AvatarProps> = ({
  src,
  name,
  status,
  size = 'md',
  className = ''
}) => {
  const getInitials = (name: string): string => {
    return name
      .split(' ')
      .map((word) => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const getColorClass = (name: string): string => {
    const index = name.charCodeAt(0) % avatarColors.length;
    return avatarColors[index];
  };

  return (
    <div className={`relative inline-flex ${className}`}>
      {src ? (
        <img
          src={src}
          alt={name}
          className={`${sizeClasses[size]} rounded-xl object-cover shadow-sm`}
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.style.display = 'none';
          }}
        />
      ) : (
        <div
          className={`
            ${sizeClasses[size]} rounded-xl flex items-center justify-center
            font-semibold shadow-sm ${getColorClass(name)}
          `}
        >
          {getInitials(name)}
        </div>
      )}
      {status && (
        <div className={`absolute ${statusPositionClasses[size]}`}>
          <StatusBadge status={status} />
        </div>
      )}
    </div>
  );
};
