import React, { useState } from 'react';
import { EvaluationRating } from '@/types';
import { Modal, Button } from '@/components/common';

interface EvaluationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (rating: EvaluationRating, comment?: string) => void;
  agentName: string;
  isInvite?: boolean;
}

const ratingDescriptions: Record<EvaluationRating, string> = {
  1: '非常不满意',
  2: '不满意',
  3: '一般',
  4: '满意',
  5: '非常满意'
};

export const EvaluationModal: React.FC<EvaluationModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  agentName,
  isInvite = false
}) => {
  const [rating, setRating] = useState<EvaluationRating | null>(null);
  const [comment, setComment] = useState('');
  const [hoverRating, setHoverRating] = useState<EvaluationRating | null>(null);

  const handleSubmit = () => {
    if (rating) {
      onSubmit(rating, comment || undefined);
      onClose();
    }
  };

  const resetState = () => {
    setRating(null);
    setComment('');
    setHoverRating(null);
  };

  const displayRating = hoverRating ?? rating;

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        if (!isInvite) {
          resetState();
        }
        onClose();
      }}
      title={isInvite ? '服务评价邀请' : '服务评价'}
      footer={
        <>
          {isInvite ? (
            <>
              <Button variant="secondary" onClick={onClose}>
                稍后评价
              </Button>
              <Button
                variant="primary"
                onClick={handleSubmit}
                disabled={!rating}
              >
                提交评价
              </Button>
            </>
          ) : (
            <Button
              variant="primary"
              onClick={handleSubmit}
              disabled={!rating}
            >
              提交评价
            </Button>
          )}
        </>
      }
    >
      <div className="space-y-6">
        {isInvite && (
          <div className="text-center">
            <p className="text-neutral-600">
              客服 <span className="font-medium text-neutral-900">{agentName}</span> 邀请您对本次服务进行评价
            </p>
          </div>
        )}

        <div className="text-center">
          <p className="text-sm font-medium text-neutral-700 mb-3">请对本次服务进行评分</p>
          <div className="flex items-center justify-center gap-2">
            {([1, 2, 3, 4, 5] as EvaluationRating[]).map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(null)}
                className="transition-transform hover:scale-110"
              >
                <svg
                  className={`w-10 h-10 ${
                    displayRating && star <= displayRating
                      ? 'text-warning'
                      : 'text-neutral-200'
                  }`}
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              </button>
            ))}
          </div>
          {displayRating && (
            <p className="mt-2 text-sm text-neutral-500">
              {ratingDescriptions[displayRating]}
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-neutral-700 mb-1.5">
            评价内容 (可选)
          </label>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="请输入您的评价内容..."
            rows={4}
            className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none"
          />
        </div>
      </div>
    </Modal>
  );
};
