import React, { useState } from 'react';
import { QuickReply } from '@/types';
import { quickReplyService } from '@/services';

interface QuickReplyPanelProps {
  onSelect: (content: string) => void;
  onClose: () => void;
}

export const QuickReplyPanel: React.FC<QuickReplyPanelProps> = ({
  onSelect,
  onClose
}) => {
  const [quickReplies, setQuickReplies] = useState<QuickReply[]>(() => 
    quickReplyService.getAllQuickReplies()
  );
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('全部');

  const categories = ['全部', ...quickReplyService.getCategories()];

  const filteredQuickReplies = quickReplies.filter(qr => {
    const matchesSearch = searchKeyword === '' || 
      qr.title.toLowerCase().includes(searchKeyword.toLowerCase()) ||
      qr.content.toLowerCase().includes(searchKeyword.toLowerCase());
    
    const matchesCategory = selectedCategory === '全部' || qr.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="absolute bottom-full right-0 mb-2 w-80 bg-white rounded-xl shadow-xl border border-neutral-200 overflow-hidden">
      <div className="p-3 border-b border-neutral-200">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-semibold text-neutral-900">快捷回复</h3>
          <button
            onClick={onClose}
            className="p-1 hover:bg-neutral-100 rounded-lg transition-colors"
          >
            <svg className="w-4 h-4 text-neutral-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        <input
          type="text"
          value={searchKeyword}
          onChange={(e) => setSearchKeyword(e.target.value)}
          placeholder="搜索快捷回复..."
          className="w-full px-3 py-2 text-sm bg-neutral-100 border-0 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
        />
      </div>
      
      <div className="flex gap-1 px-3 py-2 border-b border-neutral-200 overflow-x-auto">
        {categories.map((category) => (
          <button
            key={category}
            onClick={() => setSelectedCategory(category)}
            className={`
              px-3 py-1 text-xs font-medium rounded-full whitespace-nowrap
              transition-colors
              ${selectedCategory === category
                ? 'bg-primary text-white'
                : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
              }
            `}
          >
            {category}
          </button>
        ))}
      </div>
      
      <div className="max-h-64 overflow-y-auto">
        {filteredQuickReplies.length === 0 ? (
          <div className="p-4 text-center text-sm text-neutral-500">
            没有找到匹配的快捷回复
          </div>
        ) : (
          <div className="divide-y divide-neutral-100">
            {filteredQuickReplies.map((qr) => (
              <button
                key={qr.id}
                onClick={() => {
                  onSelect(qr.content);
                  onClose();
                }}
                className="w-full p-3 text-left hover:bg-neutral-50 transition-colors"
              >
                <p className="text-sm font-medium text-neutral-900 mb-1">{qr.title}</p>
                <p className="text-xs text-neutral-500 line-clamp-2">{qr.content}</p>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
