import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ConversationList, 
  MessageList, 
  MessageInput, 
  QuickReplyPanel, 
  TransferModal,
  EvaluationModal
} from '@/components/chat';
import { Avatar, StatusBadge, Button } from '@/components/common';
import { useAuth, useChat } from '@/contexts';
import { Agent, AgentStatus, EvaluationRating, TransferRequest } from '@/types';

export const AgentChatPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, logout, isAuthenticated, updateAgentStatus } = useAuth();
  const { 
    conversations,
    currentConversation, 
    messages,
    pendingTransfers,
    sendMessage,
    endChat,
    selectConversation,
    createTransferRequest,
    acceptTransfer,
    rejectTransfer,
    inviteEvaluation,
    submitEvaluation,
    getEvaluation
  } = useChat();

  const [showQuickReply, setShowQuickReply] = useState(false);
  const [showTransfer, setShowTransfer] = useState(false);
  const [showEvaluation, setShowEvaluation] = useState(false);
  const [showStatusMenu, setShowStatusMenu] = useState(false);
  const [isChatEnded, setIsChatEnded] = useState(false);

  const agent = currentUser as Agent | null;

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (currentConversation?.status === 'ended') {
      setIsChatEnded(true);
    }
  }, [currentConversation]);

  const handleSelectConversation = (id: string) => {
    selectConversation(id);
    setIsChatEnded(false);
  };

  const handleSendMessage = (content: string) => {
    if (isChatEnded) return;
    sendMessage(content);
  };

  const handleEndChat = async () => {
    if (!currentConversation) return;
    await endChat();
    setIsChatEnded(true);
  };

  const handleQuickReplySelect = (content: string) => {
    handleSendMessage(content);
    setShowQuickReply(false);
  };

  const handleTransfer = (agentId: string, agentName: string, reason?: string) => {
    if (!currentConversation) return;
    createTransferRequest(agentId, agentName, reason);
  };

  const handleAcceptTransfer = (requestId: string) => {
    acceptTransfer(requestId);
  };

  const handleRejectTransfer = (requestId: string, reason?: string) => {
    rejectTransfer(requestId, reason);
  };

  const handleInviteEvaluation = async () => {
    if (!currentConversation) return;
    await inviteEvaluation();
  };

  const handleStatusChange = (status: AgentStatus) => {
    if (agent) {
      updateAgentStatus(status);
      setShowStatusMenu(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const existingEvaluation = currentConversation ? getEvaluation() : undefined;

  const statusColors: Record<AgentStatus, string> = {
    online: 'bg-success',
    offline: 'bg-neutral-400',
    busy: 'bg-warning'
  };

  const statusLabels: Record<AgentStatus, string> = {
    online: '在线',
    offline: '离线',
    busy: '忙碌'
  };

  return (
    <div className="h-screen flex flex-col bg-neutral-100">
      <header className="bg-white border-b border-neutral-200 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
          </div>
          <div>
            <h1 className="text-lg font-semibold text-neutral-900">客服工作台</h1>
            <p className="text-xs text-neutral-500">
              在线客服管理系统
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {pendingTransfers.length > 0 && (
            <div className="relative">
              <Button
                variant="warning"
                size="sm"
                onClick={() => {
                  const request = pendingTransfers[0];
                  if (window.confirm(`是否接受来自 ${request.fromAgentName} 的转接请求？`)) {
                    handleAcceptTransfer(request.id);
                  }
                }}
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                </svg>
                转接请求 ({pendingTransfers.length})
              </Button>
            </div>
          )}

          <div className="relative">
            <button
              onClick={() => setShowStatusMenu(!showStatusMenu)}
              className="flex items-center gap-2 px-3 py-2 hover:bg-neutral-100 rounded-lg transition-colors"
            >
              <span className={`w-2.5 h-2.5 rounded-full ${statusColors[agent?.status || 'offline']}`} />
              <span className="text-sm text-neutral-700">
                {statusLabels[agent?.status || 'offline']}
              </span>
              <svg className="w-4 h-4 text-neutral-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {showStatusMenu && (
              <div className="absolute right-0 top-full mt-2 w-40 bg-white rounded-xl shadow-lg border border-neutral-200 py-2 z-50">
                {(['online', 'busy', 'offline'] as AgentStatus[]).map((status) => (
                  <button
                    key={status}
                    onClick={() => handleStatusChange(status)}
                    className={`
                      w-full px-4 py-2 flex items-center gap-3 text-left hover:bg-neutral-50 transition-colors
                      ${agent?.status === status ? 'bg-primary/5' : ''}
                    `}
                  >
                    <span className={`w-2.5 h-2.5 rounded-full ${statusColors[status]}`} />
                    <span className="text-sm text-neutral-700">{statusLabels[status]}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-3 pl-4 border-l border-neutral-200">
            <Avatar src={agent?.avatar} name={agent?.name || ''} status={agent?.status || 'offline'} />
            <div className="hidden sm:block">
              <p className="text-sm font-medium text-neutral-900">{agent?.name}</p>
              <p className="text-xs text-neutral-500">客服专员</p>
            </div>
            <button
              onClick={handleLogout}
              className="p-2 hover:bg-neutral-100 rounded-lg transition-colors"
            >
              <svg className="w-5 h-5 text-neutral-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden">
        <ConversationList
          conversations={conversations}
          selectedConversationId={currentConversation?.id}
          onSelectConversation={handleSelectConversation}
          role="agent"
          title="我的会话"
        />

        <div className="flex-1 flex flex-col">
          {!currentConversation ? (
            <div className="flex-1 flex items-center justify-center bg-neutral-50">
              <div className="text-center">
                <div className="w-20 h-20 mx-auto mb-4 bg-neutral-100 rounded-2xl flex items-center justify-center">
                  <svg className="w-10 h-10 text-neutral-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-neutral-900 mb-2">选择一个会话</h3>
                <p className="text-sm text-neutral-500">
                  从左侧列表选择一个会话开始回复
                </p>
              </div>
            </div>
          ) : (
            <>
              <div className="bg-white border-b border-neutral-200 px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Avatar 
                    src={currentConversation.userAvatar} 
                    name={currentConversation.userName}
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-neutral-900">
                        {currentConversation.userName}
                      </span>
                      <StatusBadge 
                        status={isChatEnded ? 'ended' : 'active'} 
                        showText 
                      />
                    </div>
                    <p className="text-xs text-neutral-500">
                      访客
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {!isChatEnded && (
                    <>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setShowTransfer(true)}
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                        </svg>
                        转接
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={handleEndChat}
                      >
                        结束会话
                      </Button>
                    </>
                  )}
                  {isChatEnded && (
                    <div className="flex items-center gap-2">
                      {!existingEvaluation && (
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={handleInviteEvaluation}
                        >
                          邀请评价
                        </Button>
                      )}
                      {existingEvaluation && (
                        <div className="flex items-center gap-2 px-3 py-1.5 bg-neutral-100 rounded-lg">
                          <span className="text-sm text-neutral-600">已评价:</span>
                          <span className="text-warning">
                            {'★'.repeat(existingEvaluation.rating)}
                            {'☆'.repeat(5 - existingEvaluation.rating)}
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <MessageList
                messages={messages}
                currentUserId={currentUser?.id || ''}
                userAvatar={currentConversation.userAvatar}
                agentAvatar={agent?.avatar}
              />

              <div className="relative">
                {showQuickReply && (
                  <QuickReplyPanel
                    onSelect={handleQuickReplySelect}
                    onClose={() => setShowQuickReply(false)}
                  />
                )}
                <MessageInput
                  onSend={handleSendMessage}
                  disabled={isChatEnded}
                  placeholder={isChatEnded ? '会话已结束' : '输入回复内容...'}
                  onQuickReplyClick={() => setShowQuickReply(!showQuickReply)}
                />
              </div>
            </>
          )}
        </div>
      </main>

      <TransferModal
        isOpen={showTransfer}
        onClose={() => setShowTransfer(false)}
        onTransfer={handleTransfer}
        currentAgentId={currentUser?.id || ''}
      />

      <EvaluationModal
        isOpen={showEvaluation}
        onClose={() => setShowEvaluation(false)}
        onSubmit={(rating, comment) => {
          if (currentConversation) {
            submitEvaluation(rating, comment);
          }
        }}
        agentName={agent?.name || ''}
        isInvite={false}
      />
    </div>
  );
};
