import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  MessageList, 
  MessageInput, 
  EvaluationModal
} from '@/components/chat';
import { Avatar, StatusBadge, Button } from '@/components/common';
import { useAuth, useChat } from '@/contexts';
import { queueService, evaluationService, dataStore } from '@/services';
import { EvaluationRating, Conversation, Message } from '@/types';

export const UserChatPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, logout, isAuthenticated } = useAuth();
  const { 
    currentConversation, 
    messages, 
    queueItem,
    sendMessage,
    startChat,
    endChat,
    leaveQueue,
    submitEvaluation,
    getEvaluation,
    refreshConversations
  } = useChat();

  const [chatStarted, setChatStarted] = useState(false);
  const [showEvaluation, setShowEvaluation] = useState(false);
  const [isWaiting, setIsWaiting] = useState(false);
  const [isChatEnded, setIsChatEnded] = useState(false);
  const [hasEvaluationInvite, setHasEvaluationInvite] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (currentUser && currentUser.name && !chatStarted && !isWaiting && !currentConversation) {
      startChatWithUser();
    }
  }, [currentUser, chatStarted, isWaiting, currentConversation]);

  const startChatWithUser = useCallback(async () => {
    if (!currentUser?.name) return;
    
    try {
      setIsWaiting(true);
      const result = await startChat(currentUser.name);
      
      if (!result.queued) {
        setChatStarted(true);
        setIsWaiting(false);
      }
    } catch (error) {
      setIsWaiting(false);
      console.error('Failed to start chat:', error);
    }
  }, [currentUser, startChat]);

  useEffect(() => {
    if (currentConversation) {
      setIsWaiting(false);
      setChatStarted(true);
    }
  }, [currentConversation]);

  useEffect(() => {
    if (queueItem) {
      setIsWaiting(true);
    }
  }, [queueItem]);

  useEffect(() => {
    if (currentConversation?.status === 'ended') {
      setIsChatEnded(true);
    }
  }, [currentConversation]);

  useEffect(() => {
    const hasInvite = messages.some(msg => 
      msg.senderType === 'system' && 
      (msg.content.includes('邀请您对本次服务进行评价') || 
       msg.content.includes('评价服务') ||
       msg.content.includes('选择评分'))
    );
    setHasEvaluationInvite(hasInvite);
  }, [messages]);

  const handleStartChat = async () => {
    if (!currentUser?.name) return;
    await startChatWithUser();
  };

  const handleSendMessage = (content: string) => {
    if (isChatEnded) return;
    sendMessage(content);
  };

  const handleEndChat = async () => {
    await endChat();
    setIsChatEnded(true);
  };

  const handleSubmitEvaluation = (rating: EvaluationRating, comment?: string) => {
    submitEvaluation(rating, comment);
    setShowEvaluation(false);
    setHasEvaluationInvite(false);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const existingEvaluation = currentConversation ? getEvaluation() : undefined;

  const renderStars = (rating: number) => {
    return (
      <span className="text-warning">
        {'★'.repeat(rating)}{'☆'.repeat(5 - rating)}
      </span>
    );
  };

  return (
    <div className="h-screen flex flex-col bg-neutral-100">
      <header className="bg-white border-b border-neutral-200 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
          </div>
          <div>
            <h1 className="text-lg font-semibold text-neutral-900">客服中心</h1>
            <p className="text-xs text-neutral-500">在线客服支持</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          {currentUser && (
            <div className="flex items-center gap-2">
              <Avatar src={currentUser.avatar} name={currentUser.name} size="sm" />
              <span className="text-sm font-medium text-neutral-700">{currentUser.name}</span>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="p-2 hover:bg-neutral-100 rounded-lg transition-colors"
          >
            <svg className="w-5 h-5 text-neutral-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </button>
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden">
        {!chatStarted && !isWaiting ? (
          <div className="flex-1 flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8 text-center">
              <div className="w-20 h-20 mx-auto mb-6 bg-primary/10 rounded-2xl flex items-center justify-center">
                <svg className="w-10 h-10 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              
              <h2 className="text-xl font-semibold text-neutral-900 mb-2">
                欢迎使用在线客服
              </h2>
              <p className="text-neutral-500 mb-8">
                {currentUser?.name 
                  ? `您好，${currentUser.name}。点击按钮开始对话`
                  : '请输入您的昵称，开始与客服对话'
                }
              </p>

              <div className="space-y-4">
                {!currentUser?.name && (
                  <p className="text-sm text-neutral-500">请先选择账号登录</p>
                )}
                
                <Button
                  variant="primary"
                  size="lg"
                  onClick={handleStartChat}
                  disabled={!currentUser?.name}
                  className="w-full"
                >
                  {currentUser?.name ? `开始对话 (${currentUser.name})` : '开始对话'}
                </Button>
              </div>

              <p className="mt-6 text-xs text-neutral-400">
                客服工作时间: 9:00 - 21:00
              </p>
            </div>
          </div>
        ) : currentConversation ? (
          <div className="flex-1 flex flex-col">
            <div className="bg-white border-b border-neutral-200 px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar 
                  src={currentConversation.agentAvatar} 
                  name={currentConversation.agentName}
                  status={isChatEnded ? 'offline' : 'online'}
                />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-neutral-900">
                      {currentConversation.agentName}
                    </span>
                    <StatusBadge 
                      status={isChatEnded ? 'ended' : 'active'} 
                      showText 
                    />
                  </div>
                  <p className="text-xs text-neutral-500">
                    在线客服
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {!isChatEnded && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={handleEndChat}
                  >
                    结束对话
                  </Button>
                )}
                {isChatEnded && !existingEvaluation && (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => setShowEvaluation(true)}
                  >
                    评价服务
                  </Button>
                )}
              </div>
            </div>

            <MessageList
              messages={messages}
              currentUserId={currentUser?.id || ''}
              userAvatar={currentUser?.avatar}
              agentAvatar={currentConversation.agentAvatar}
            />

            {(isChatEnded && hasEvaluationInvite && !existingEvaluation) ? (
              <div className="bg-warning/10 border-t border-warning/20 px-4 py-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <svg className="w-5 h-5 text-warning" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                    </svg>
                    <span className="text-sm font-medium text-warning">客服邀请您评价本次服务</span>
                  </div>
                  <Button
                    variant="warning"
                    size="sm"
                    onClick={() => setShowEvaluation(true)}
                  >
                    去评价
                  </Button>
                </div>
              </div>
            ) : existingEvaluation ? (
              <div className="bg-success/10 border-t border-success/20 px-4 py-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <svg className="w-5 h-5 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span className="text-sm font-medium text-success">已评价</span>
                    <span className="text-sm">{renderStars(existingEvaluation.rating)}</span>
                  </div>
                  {existingEvaluation.comment && (
                    <span className="text-xs text-neutral-500">{existingEvaluation.comment}</span>
                  )}
                </div>
              </div>
            ) : (
              <MessageInput
                onSend={handleSendMessage}
                disabled={isChatEnded}
                placeholder={isChatEnded ? '对话已结束' : '输入消息...'}
              />
            )}
          </div>
        ) : isWaiting && queueItem ? (
          <div className="flex-1 flex flex-col">
            <div className="bg-white border-b border-neutral-200 px-4 py-3 flex items-center gap-3">
              <div className="w-10 h-10 bg-warning rounded-xl flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h2 className="font-semibold text-neutral-900">排队中</h2>
                <p className="text-xs text-neutral-500">请稍候，客服正忙</p>
              </div>
            </div>
            
            <div className="flex-1 flex items-center justify-center p-4">
              <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8 text-center">
                <div className="w-20 h-20 mx-auto mb-6 bg-warning/10 rounded-2xl flex items-center justify-center">
                  <svg className="w-10 h-10 text-warning animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                
                <h2 className="text-xl font-semibold text-neutral-900 mb-2">
                  排队等待中
                </h2>
                <p className="text-neutral-500 mb-6">
                  目前客服正忙，您已加入队列
                </p>

                <div className="space-y-4 mb-8">
                  <div className="flex items-center justify-between p-4 bg-neutral-50 rounded-xl">
                    <span className="text-sm text-neutral-600">当前位置</span>
                    <span className="text-lg font-bold text-primary">第 {queueItem.position} 位</span>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-neutral-50 rounded-xl">
                    <span className="text-sm text-neutral-600">预计等待时间</span>
                    <span className="text-lg font-bold text-primary">
                      {queueService.formatWaitTime(queueItem.estimatedWaitTime || 0)}
                    </span>
                  </div>
                </div>

                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => {
                    leaveQueue();
                    setIsWaiting(false);
                  }}
                  className="w-full"
                >
                  离开队列
                </Button>
              </div>
            </div>
          </div>
        ) : null}
      </main>

      <EvaluationModal
        isOpen={showEvaluation}
        onClose={() => setShowEvaluation(false)}
        onSubmit={handleSubmitEvaluation}
        agentName={currentConversation?.agentName || ''}
        isInvite={hasEvaluationInvite}
      />
    </div>
  );
};
