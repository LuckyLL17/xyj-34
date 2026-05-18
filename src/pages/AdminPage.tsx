import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Avatar, StatusBadge, Button, Modal, Input, Spinner } from '@/components/common';
import { useAuth } from '@/contexts';
import { dataStore, assignmentService, quickReplyService, chatService, queueService, sharedDataStore, evaluationService } from '@/services';
import { Agent, AgentStatus, User, QuickReply, Conversation, Message, Evaluation } from '@/types';
import { generateId } from '@/utils';

type TabType = 'overview' | 'agents' | 'users' | 'conversations' | 'quick-replies' | 'queue' | 'settings';

export const AdminPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, logout, isAuthenticated } = useAuth();

  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [agents, setAgents] = useState<Agent[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [quickReplies, setQuickReplies] = useState<QuickReply[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  
  const [showAddQuickReply, setShowAddQuickReply] = useState(false);
  const [newQuickReply, setNewQuickReply] = useState({
    title: '',
    content: '',
    category: '常用'
  });

  const [showConversationDetail, setShowConversationDetail] = useState(false);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [selectedMessages, setSelectedMessages] = useState<Message[]>([]);
  const [selectedEvaluation, setSelectedEvaluation] = useState<Evaluation | null>(null);

  const [showAddAgent, setShowAddAgent] = useState(false);
  const [editingAgent, setEditingAgent] = useState<Agent | null>(null);
  const [newAgent, setNewAgent] = useState({
    name: '',
    maxConversations: 3
  });

  const [showAddUser, setShowAddUser] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [newUser, setNewUser] = useState({
    name: '',
    avatar: ''
  });

  const refreshData = useCallback(() => {
    setAgents(dataStore.getAgents());
    setUsers(dataStore.getUsers());
    setQuickReplies(quickReplyService.getAllQuickReplies());
    setConversations(chatService.getEndedConversations());
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    refreshData();
    const unsubscribe = sharedDataStore.onDataChange(refreshData);
    return unsubscribe;
  }, [refreshData]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleToggleRandomAssignment = () => {
    const current = assignmentService.isRandomAssignmentEnabled();
    assignmentService.setRandomAssignment(!current);
    refreshData();
  };

  const handleAddQuickReply = async () => {
    if (!newQuickReply.title || !newQuickReply.content) return;
    
    await quickReplyService.createQuickReply(
      newQuickReply.title,
      newQuickReply.content,
      newQuickReply.category
    );
    
    setNewQuickReply({ title: '', content: '', category: '常用' });
    setShowAddQuickReply(false);
    refreshData();
  };

  const handleDeleteQuickReply = async (id: string) => {
    if (window.confirm('确定要删除这条快捷回复吗？')) {
      await quickReplyService.deleteQuickReply(id);
      refreshData();
    }
  };

  const handleViewConversationDetail = (conv: Conversation) => {
    setSelectedConversation(conv);
    const msgs = chatService.getMessages(conv.id);
    setSelectedMessages(msgs);
    const evalItem = evaluationService.getEvaluationByConversation(conv.id);
    setSelectedEvaluation(evalItem || null);
    setShowConversationDetail(true);
  };

  const handleAddAgent = () => {
    if (!newAgent.name.trim()) return;
    
    const agent: Agent = {
      id: generateId(),
      name: newAgent.name.trim(),
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${Date.now()}`,
      status: 'offline',
      maxConversations: newAgent.maxConversations,
      currentConversations: 0,
      createdAt: new Date()
    };

    dataStore.addAgent(agent);
    setNewAgent({ name: '', maxConversations: 3 });
    setShowAddAgent(false);
    refreshData();
  };

  const handleEditAgent = (agent: Agent) => {
    setEditingAgent({ ...agent });
  };

  const handleSaveEditAgent = () => {
    if (!editingAgent) return;
    dataStore.updateAgent(editingAgent.id, {
      name: editingAgent.name,
      maxConversations: editingAgent.maxConversations,
      status: editingAgent.status
    });
    setEditingAgent(null);
    refreshData();
  };

  const handleDeleteAgent = (id: string) => {
    if (window.confirm('确定要删除这个客服吗？此操作不可撤销。')) {
      dataStore.deleteAgent(id);
      refreshData();
    }
  };

  const handleAddUser = () => {
    if (!newUser.name.trim()) return;
    
    const user: User = {
      id: generateId(),
      name: newUser.name.trim(),
      avatar: newUser.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${Date.now()}`
    };

    dataStore.createUser(user);
    setNewUser({ name: '', avatar: '' });
    setShowAddUser(false);
    refreshData();
  };

  const handleEditUser = (user: User) => {
    setEditingUser({ ...user });
  };

  const handleSaveEditUser = () => {
    if (!editingUser) return;
    dataStore.updateUser(editingUser.id, {
      name: editingUser.name,
      avatar: editingUser.avatar
    });
    setEditingUser(null);
    refreshData();
  };

  const handleDeleteUser = (id: string) => {
    if (window.confirm('确定要删除这个用户吗？此操作不可撤销。')) {
      dataStore.deleteUser(id);
      refreshData();
    }
  };

  const tabs: { key: TabType; label: string; icon: React.ReactNode }[] = [
    {
      key: 'overview',
      label: '概览',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
        </svg>
      )
    },
    {
      key: 'agents',
      label: '客服管理',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      )
    },
    {
      key: 'users',
      label: '用户管理',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
      )
    },
    {
      key: 'queue',
      label: '排队队列',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      )
    },
    {
      key: 'conversations',
      label: '会话记录',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      )
    },
    {
      key: 'quick-replies',
      label: '快捷回复',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
        </svg>
      )
    },
    {
      key: 'settings',
      label: '系统设置',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      )
    }
  ];

  const renderOverview = () => {
    const onlineAgents = agents.filter(a => a.status === 'online');
    const activeConversations = dataStore.getConversations().filter(c => c.status === 'active');
    const queueItems = queueService.getQueue();

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-neutral-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-neutral-500">在线客服</p>
                <p className="text-2xl font-bold text-success mt-1">{onlineAgents.length}</p>
              </div>
              <div className="w-12 h-12 bg-success/10 rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-neutral-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-neutral-500">进行中会话</p>
                <p className="text-2xl font-bold text-primary mt-1">{activeConversations.length}</p>
              </div>
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-neutral-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-neutral-500">排队等待</p>
                <p className="text-2xl font-bold text-warning mt-1">{queueItems.length}</p>
              </div>
              <div className="w-12 h-12 bg-warning/10 rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-warning" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-neutral-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-neutral-500">历史会话</p>
                <p className="text-2xl font-bold text-neutral-700 mt-1">{conversations.length}</p>
              </div>
              <div className="w-12 h-12 bg-neutral-100 rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-neutral-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-neutral-200">
            <h3 className="text-base font-semibold text-neutral-900 mb-4">在线客服列表</h3>
            <div className="space-y-3">
              {onlineAgents.length === 0 ? (
                <p className="text-sm text-neutral-500 text-center py-4">暂无在线客服</p>
              ) : (
                onlineAgents.map((agent) => (
                  <div key={agent.id} className="flex items-center justify-between p-3 bg-neutral-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Avatar src={agent.avatar} name={agent.name} status={agent.status} />
                      <div>
                        <p className="text-sm font-medium text-neutral-900">{agent.name}</p>
                        <p className="text-xs text-neutral-500">
                          当前会话: {agent.currentConversations}/{agent.maxConversations}
                        </p>
                      </div>
                    </div>
                    <StatusBadge status={agent.status} showText />
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-sm border border-neutral-200">
            <h3 className="text-base font-semibold text-neutral-900 mb-4">系统状态</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-neutral-600">自动分配模式</span>
                <div className="flex items-center gap-2">
                  <span className={`text-sm font-medium ${assignmentService.isRandomAssignmentEnabled() ? 'text-success' : 'text-neutral-500'}`}>
                    {assignmentService.isRandomAssignmentEnabled() ? '已开启' : '已关闭'}
                  </span>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={handleToggleRandomAssignment}
                  >
                    {assignmentService.isRandomAssignmentEnabled() ? '关闭' : '开启'}
                  </Button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-neutral-600">WebSocket连接</span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 bg-success rounded-full animate-pulse" />
                  <span className="text-sm text-success">已连接</span>
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-neutral-600">快捷回复数量</span>
                <span className="text-sm font-medium text-neutral-900">{quickReplies.length}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderAgents = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-neutral-900">客服列表</h3>
        <Button variant="primary" onClick={() => setShowAddAgent(true)}>
          添加客服
        </Button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-neutral-200">
        <div className="divide-y divide-neutral-100">
          {agents.map((agent) => (
            <div key={agent.id} className="p-4 flex items-center justify-between">
              {editingAgent?.id === agent.id ? (
                <div className="flex-1 flex items-center gap-4">
                  <Avatar src={editingAgent.avatar} name={editingAgent.name} />
                  <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Input
                      placeholder="客服姓名"
                      value={editingAgent.name}
                      onChange={(e) => setEditingAgent({ ...editingAgent, name: e.target.value })}
                    />
                    <select
                      value={editingAgent.status}
                      onChange={(e) => setEditingAgent({ ...editingAgent, status: e.target.value as AgentStatus })}
                      className="px-3 py-2.5 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
                    >
                      <option value="online">在线</option>
                      <option value="offline">离线</option>
                      <option value="busy">忙碌</option>
                    </select>
                    <div className="flex gap-2">
                      <Button variant="primary" size="sm" onClick={handleSaveEditAgent}>
                        保存
                      </Button>
                      <Button variant="secondary" size="sm" onClick={() => setEditingAgent(null)}>
                        取消
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-4">
                    <Avatar src={agent.avatar} name={agent.name} status={agent.status} />
                    <div>
                      <p className="font-medium text-neutral-900">{agent.name}</p>
                      <p className="text-sm text-neutral-500">
                        会话数: {agent.currentConversations}/{agent.maxConversations}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusBadge status={agent.status} showText />
                    <div className="w-24 bg-neutral-200 rounded-full h-2 hidden md:block">
                      <div
                        className="bg-primary h-2 rounded-full transition-all"
                        style={{ 
                          width: `${Math.min(100, (agent.currentConversations / agent.maxConversations) * 100)}%` 
                        }}
                      />
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => handleEditAgent(agent)}>
                      编辑
                    </Button>
                    <Button variant="danger" size="sm" onClick={() => handleDeleteAgent(agent.id)}>
                      删除
                    </Button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </div>

      <Modal
        isOpen={showAddAgent}
        onClose={() => setShowAddAgent(false)}
        title="添加客服"
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowAddAgent(false)}>
              取消
            </Button>
            <Button
              variant="primary"
              onClick={handleAddAgent}
              disabled={!newAgent.name.trim()}
            >
              添加
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="客服姓名"
            placeholder="请输入客服姓名"
            value={newAgent.name}
            onChange={(e) => setNewAgent(prev => ({ ...prev, name: e.target.value }))}
          />
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1.5">
              最大同时会话数
            </label>
            <select
              value={newAgent.maxConversations}
              onChange={(e) => setNewAgent(prev => ({ ...prev, maxConversations: parseInt(e.target.value) }))}
              className="w-full px-3 py-2.5 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
            >
              <option value={1}>1 个</option>
              <option value={2}>2 个</option>
              <option value={3}>3 个</option>
              <option value={5}>5 个</option>
              <option value={10}>10 个</option>
            </select>
          </div>
        </div>
      </Modal>
    </div>
  );

  const renderUsers = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-neutral-900">用户列表</h3>
        <Button variant="primary" onClick={() => setShowAddUser(true)}>
          添加用户
        </Button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-neutral-200">
        <div className="divide-y divide-neutral-100">
          {users.length === 0 ? (
            <div className="p-8 text-center">
              <svg className="w-12 h-12 mx-auto text-neutral-300 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              <p className="text-sm text-neutral-500">暂无用户数据</p>
            </div>
          ) : (
            users.map((user) => (
              <div key={user.id} className="p-4 flex items-center justify-between">
                {editingUser?.id === user.id ? (
                  <div className="flex-1 flex items-center gap-4">
                    <Avatar src={editingUser.avatar} name={editingUser.name} />
                    <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4">
                      <Input
                        placeholder="用户昵称"
                        value={editingUser.name}
                        onChange={(e) => setEditingUser({ ...editingUser, name: e.target.value })}
                      />
                      <div className="flex gap-2">
                        <Button variant="primary" size="sm" onClick={() => {
                          if (editingUser) {
                            dataStore.updateUser(editingUser.id, { name: editingUser.name, avatar: editingUser.avatar });
                            setEditingUser(null);
                            refreshData();
                          }
                        }}>
                          保存
                        </Button>
                        <Button variant="secondary" size="sm" onClick={() => setEditingUser(null)}>
                          取消
                        </Button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-4">
                      <Avatar src={user.avatar} name={user.name} />
                      <div>
                        <p className="font-medium text-neutral-900">{user.name}</p>
                        <p className="text-sm text-neutral-500">ID: {user.id.slice(0, 8)}...</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="sm" onClick={() => handleEditUser(user)}>
                        编辑
                      </Button>
                      <Button variant="danger" size="sm" onClick={() => handleDeleteUser(user.id)}>
                        删除
                      </Button>
                    </div>
                  </>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      <Modal
        isOpen={showAddUser}
        onClose={() => setShowAddUser(false)}
        title="添加用户"
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowAddUser(false)}>
              取消
            </Button>
            <Button
              variant="primary"
              onClick={handleAddUser}
              disabled={!newUser.name.trim()}
            >
              添加
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="用户昵称"
            placeholder="请输入用户昵称"
            value={newUser.name}
            onChange={(e) => setNewUser(prev => ({ ...prev, name: e.target.value }))}
          />
          <Input
            label="头像地址（可选）"
            placeholder="请输入头像URL，留空则自动生成"
            value={newUser.avatar}
            onChange={(e) => setNewUser(prev => ({ ...prev, avatar: e.target.value }))}
          />
        </div>
      </Modal>
    </div>
  );

  const renderQueue = () => {
    const queueItems = queueService.getQueue();
    
    return (
      <div className="bg-white rounded-xl shadow-sm border border-neutral-200">
        <div className="p-6 border-b border-neutral-200 flex items-center justify-between">
          <h3 className="text-base font-semibold text-neutral-900">排队队列</h3>
          <span className="text-sm text-neutral-500">
            当前 {queueItems.length} 人在队列中
          </span>
        </div>
        <div className="divide-y divide-neutral-100">
          {queueItems.length === 0 ? (
            <div className="p-8 text-center">
              <svg className="w-12 h-12 mx-auto text-neutral-300 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-sm text-neutral-500">队列为空</p>
            </div>
          ) : (
            queueItems.map((item, index) => (
              <div key={item.id} className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-8 h-8 bg-neutral-100 rounded-full flex items-center justify-center">
                    <span className="text-sm font-medium text-neutral-600">{item.position}</span>
                  </div>
                  <Avatar src={item.userAvatar} name={item.userName} />
                  <div>
                    <p className="font-medium text-neutral-900">{item.userName}</p>
                    <p className="text-sm text-neutral-500">
                      预计等待: {queueService.formatWaitTime(item.estimatedWaitTime || 0)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status="online" showText />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  };

  const renderConversations = () => {
    const renderStars = (rating: number) => (
      <span className="text-warning">
        {'★'.repeat(rating)}{'☆'.repeat(5 - rating)}
      </span>
    );

    return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-neutral-900">会话记录</h3>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-neutral-200">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-neutral-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase">访客</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase">客服</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase">状态</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase">评价</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase">开始时间</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {conversations.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-sm text-neutral-500">
                    暂无会话记录
                  </td>
                </tr>
              ) : (
                conversations.slice(0, 50).map((conv) => {
                  const evalItem = evaluationService.getEvaluationByConversation(conv.id);
                  return (
                    <tr key={conv.id} className="hover:bg-neutral-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <Avatar src={conv.userAvatar} name={conv.userName} size="sm" />
                          <span className="text-sm font-medium text-neutral-900">{conv.userName}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <Avatar src={conv.agentAvatar} name={conv.agentName} size="sm" />
                          <span className="text-sm text-neutral-900">{conv.agentName}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={conv.status} showText />
                      </td>
                      <td className="px-6 py-4">
                        {evalItem ? (
                          <div className="flex items-center gap-2">
                            {renderStars(evalItem.rating)}
                            <span className="text-xs text-neutral-500">({evalItem.rating}星)</span>
                          </div>
                        ) : (
                          <span className="text-sm text-neutral-400">未评价</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-sm text-neutral-500">
                        {conv.startedAt.toLocaleString('zh-CN')}
                      </td>
                      <td className="px-6 py-4">
                        <Button variant="ghost" size="sm" onClick={() => handleViewConversationDetail(conv)}>
                          查看详情
                        </Button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        isOpen={showConversationDetail}
        onClose={() => setShowConversationDetail(false)}
        title={`会话详情 - ${selectedConversation?.userName} & ${selectedConversation?.agentName}`}
        size="xl"
        footer={
          <Button variant="secondary" onClick={() => setShowConversationDetail(false)}>
            关闭
          </Button>
        }
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-neutral-50 rounded-xl">
            <div className="flex items-center gap-4">
              <Avatar src={selectedConversation?.userAvatar} name={selectedConversation?.userName || ''} />
              <div>
                <p className="font-medium text-neutral-900">{selectedConversation?.userName}</p>
                <p className="text-xs text-neutral-500">访客</p>
              </div>
            </div>
            <div className="text-2xl text-neutral-300">⟷</div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="font-medium text-neutral-900">{selectedConversation?.agentName}</p>
                <p className="text-xs text-neutral-500">客服</p>
              </div>
              <Avatar src={selectedConversation?.agentAvatar} name={selectedConversation?.agentName || ''} />
            </div>
          </div>

          {selectedEvaluation && (
            <div className="p-4 bg-success/5 border border-success/20 rounded-xl">
              <div className="flex items-center gap-2 mb-2">
                <svg className="w-5 h-5 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                </svg>
                <span className="text-sm font-medium text-success">服务评价</span>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-warning text-lg">
                    {'★'.repeat(selectedEvaluation.rating)}{'☆'.repeat(5 - selectedEvaluation.rating)}
                  </span>
                  <span className="text-sm font-medium text-neutral-700">{selectedEvaluation.rating} 星</span>
                </div>
                {selectedEvaluation.comment && (
                  <div className="flex-1">
                    <p className="text-sm text-neutral-600">
                      <span className="text-neutral-400">评价：</span>
                      {selectedEvaluation.comment}
                    </p>
                  </div>
                )}
              </div>
              <p className="text-xs text-neutral-400 mt-2">
                评价时间：{selectedEvaluation.createdAt.toLocaleString('zh-CN')}
              </p>
            </div>
          )}

          <div className="h-96 overflow-y-auto p-4 bg-neutral-50 rounded-xl">
            {selectedMessages.length === 0 ? (
              <div className="h-full flex items-center justify-center text-neutral-500">
                暂无消息记录
              </div>
            ) : (
              <div className="space-y-4">
                {selectedMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.senderType === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    {msg.senderType === 'system' ? (
                      <div className="w-full text-center">
                        <span className="inline-block px-4 py-1 text-xs text-neutral-500 bg-neutral-200 rounded-full">
                          {msg.content}
                        </span>
                      </div>
                    ) : (
                      <div className={`max-w-[70%] ${msg.senderType === 'user' ? 'flex flex-col items-end' : 'flex flex-col items-start'}`}>
                        <div
                          className={`px-4 py-2.5 rounded-2xl ${
                            msg.senderType === 'user'
                              ? 'bg-primary text-white rounded-br-md'
                              : 'bg-white text-neutral-900 border border-neutral-200 rounded-bl-md shadow-sm'
                          }`}
                        >
                          <p className="text-sm whitespace-pre-wrap break-words">{msg.content}</p>
                        </div>
                        <span className="text-xs text-neutral-400 mt-1 px-1">
                          {msg.timestamp.toLocaleTimeString('zh-CN')}
                        </span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
};

  const renderQuickReplies = () => {
    const categories = quickReplyService.getCategories();
    
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-neutral-900">快捷回复管理</h3>
          <Button variant="primary" onClick={() => setShowAddQuickReply(true)}>
            添加快捷回复
          </Button>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-neutral-200">
          {categories.length > 0 ? (
            <div className="divide-y divide-neutral-100">
              {categories.map((category) => {
                const categoryReplies = quickReplies.filter(qr => qr.category === category);
                return (
                  <div key={category}>
                    <div className="px-6 py-3 bg-neutral-50">
                      <h4 className="text-sm font-medium text-neutral-700">{category}</h4>
                    </div>
                    <div className="divide-y divide-neutral-100">
                      {categoryReplies.map((qr) => (
                        <div key={qr.id} className="px-6 py-4 flex items-start justify-between">
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-neutral-900">{qr.title}</p>
                            <p className="text-sm text-neutral-500 mt-1 line-clamp-2">{qr.content}</p>
                          </div>
                          <div className="flex items-center gap-2 ml-4 flex-shrink-0">
                            <Button variant="danger" size="sm" onClick={() => handleDeleteQuickReply(qr.id)}>
                              删除
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-8 text-center">
              <svg className="w-12 h-12 mx-auto text-neutral-300 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
              </svg>
              <p className="text-sm text-neutral-500">暂无快捷回复</p>
            </div>
          )}
        </div>

        <Modal
          isOpen={showAddQuickReply}
          onClose={() => setShowAddQuickReply(false)}
          title="添加快捷回复"
          footer={
            <>
              <Button variant="secondary" onClick={() => setShowAddQuickReply(false)}>
                取消
              </Button>
              <Button
                variant="primary"
                onClick={handleAddQuickReply}
                disabled={!newQuickReply.title || !newQuickReply.content}
              >
                添加
              </Button>
            </>
          }
        >
          <div className="space-y-4">
            <Input
              label="标题"
              placeholder="请输入快捷回复标题"
              value={newQuickReply.title}
              onChange={(e) => setNewQuickReply(prev => ({ ...prev, title: e.target.value }))}
            />
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                分类
              </label>
              <select
                value={newQuickReply.category}
                onChange={(e) => setNewQuickReply(prev => ({ ...prev, category: e.target.value }))}
                className="w-full px-3 py-2.5 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
              >
                <option value="常用">常用</option>
                <option value="问候">问候</option>
                <option value="结束">结束</option>
                <option value="转接">转接</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                回复内容
              </label>
              <textarea
                value={newQuickReply.content}
                onChange={(e) => setNewQuickReply(prev => ({ ...prev, content: e.target.value }))}
                placeholder="请输入快捷回复内容"
                rows={4}
                className="w-full px-3 py-2.5 text-sm border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none"
              />
            </div>
          </div>
        </Modal>
      </div>
    );
  };

  const renderSettings = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-xl p-6 shadow-sm border border-neutral-200">
        <h3 className="text-base font-semibold text-neutral-900 mb-4">分配设置</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between py-3 border-b border-neutral-100">
            <div>
              <p className="font-medium text-neutral-900">自动随机分配</p>
              <p className="text-sm text-neutral-500">开启后，用户发起咨询时系统自动分配给空闲客服</p>
            </div>
            <button
              onClick={handleToggleRandomAssignment}
              className={`
                relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none
                ${assignmentService.isRandomAssignmentEnabled() ? 'bg-primary' : 'bg-neutral-200'}
              `}
            >
              <span
                className={`
                  pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out
                  ${assignmentService.isRandomAssignmentEnabled() ? 'translate-x-5' : 'translate-x-0'}
                `}
              />
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl p-6 shadow-sm border border-neutral-200">
        <h3 className="text-base font-semibold text-neutral-900 mb-4">系统信息</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between py-2">
            <span className="text-sm text-neutral-600">系统版本</span>
            <span className="text-sm font-medium text-neutral-900">1.0.0</span>
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="text-sm text-neutral-600">客服总数</span>
            <span className="text-sm font-medium text-neutral-900">{agents.length}</span>
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="text-sm text-neutral-600">用户总数</span>
            <span className="text-sm font-medium text-neutral-900">{users.length}</span>
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="text-sm text-neutral-600">快捷回复数量</span>
            <span className="text-sm font-medium text-neutral-900">{quickReplies.length}</span>
          </div>
        </div>
      </div>
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return renderOverview();
      case 'agents':
        return renderAgents();
      case 'users':
        return renderUsers();
      case 'queue':
        return renderQueue();
      case 'conversations':
        return renderConversations();
      case 'quick-replies':
        return renderQuickReplies();
      case 'settings':
        return renderSettings();
      default:
        return renderOverview();
    }
  };

  return (
    <div className="h-screen flex flex-col bg-neutral-100">
      <header className="bg-white border-b border-neutral-200 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-warning rounded-xl flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <div>
            <h1 className="text-lg font-semibold text-neutral-900">管理后台</h1>
            <p className="text-xs text-neutral-500">客服系统管理中心</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 pl-4 border-l border-neutral-200">
            <Avatar src={currentUser?.avatar} name={currentUser?.name || ''} />
            <div className="hidden sm:block">
              <p className="text-sm font-medium text-neutral-900">{currentUser?.name}</p>
              <p className="text-xs text-neutral-500">系统管理员</p>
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
        <aside className="w-64 bg-white border-r border-neutral-200 flex flex-col">
          <nav className="flex-1 p-4 space-y-1">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`
                  w-full px-4 py-3 flex items-center gap-3 rounded-xl transition-all
                  ${activeTab === tab.key
                    ? 'bg-primary/10 text-primary font-medium'
                    : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900'
                  }
                `}
              >
                {tab.icon}
                <span className="text-sm">{tab.label}</span>
              </button>
            ))}
          </nav>
        </aside>

        <div className="flex-1 overflow-y-auto p-6">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};
