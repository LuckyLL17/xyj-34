import React, { useState } from 'react';
import { Agent, AgentStatus } from '@/types';
import { dataStore } from '@/services';
import { Modal, Button, Input, Avatar, StatusBadge } from '@/components/common';

interface TransferModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTransfer: (agentId: string, agentName: string, reason?: string) => void;
  currentAgentId: string;
}

export const TransferModal: React.FC<TransferModalProps> = ({
  isOpen,
  onClose,
  onTransfer,
  currentAgentId
}) => {
  const [selectedAgentId, setSelectedAgentId] = useState<string>('');
  const [reason, setReason] = useState('');
  const [searchKeyword, setSearchKeyword] = useState('');

  const availableAgents = dataStore.getAgents().filter(
    agent => agent.id !== currentAgentId && agent.status === 'online'
  );

  const filteredAgents = availableAgents.filter(agent =>
    agent.name.toLowerCase().includes(searchKeyword.toLowerCase())
  );

  const handleTransfer = () => {
    const selectedAgent = availableAgents.find(a => a.id === selectedAgentId);
    if (selectedAgent) {
      onTransfer(selectedAgentId, selectedAgent.name, reason || undefined);
      onClose();
    }
  };

  const resetState = () => {
    setSelectedAgentId('');
    setReason('');
    setSearchKeyword('');
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        resetState();
        onClose();
      }}
      title="转接会话"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            取消
          </Button>
          <Button
            variant="primary"
            onClick={handleTransfer}
            disabled={!selectedAgentId}
          >
            确认转接
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-neutral-700 mb-1.5">
            搜索客服
          </label>
          <Input
            placeholder="输入客服姓名搜索..."
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-neutral-700 mb-1.5">
            选择目标客服
          </label>
          <div className="max-h-48 overflow-y-auto border border-neutral-200 rounded-lg">
            {filteredAgents.length === 0 ? (
              <div className="p-4 text-center text-sm text-neutral-500">
                {availableAgents.length === 0 
                  ? '暂无其他在线客服' 
                  : '没有找到匹配的客服'
                }
              </div>
            ) : (
              <div className="divide-y divide-neutral-100">
                {filteredAgents.map((agent) => (
                  <button
                    key={agent.id}
                    onClick={() => setSelectedAgentId(agent.id)}
                    className={`
                      w-full p-3 flex items-center gap-3 text-left
                      transition-colors
                      ${selectedAgentId === agent.id
                        ? 'bg-primary/10'
                        : 'hover:bg-neutral-50'
                      }
                    `}
                  >
                    <Avatar src={agent.avatar} name={agent.name} status={agent.status} />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-neutral-900">{agent.name}</p>
                      <p className="text-xs text-neutral-500">
                        当前会话: {agent.currentConversations}/{agent.maxConversations}
                      </p>
                    </div>
                    <StatusBadge status={agent.status} showText />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-neutral-700 mb-1.5">
            转接原因 (可选)
          </label>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="请输入转接原因..."
            rows={3}
            className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none"
          />
        </div>
      </div>
    </Modal>
  );
};
