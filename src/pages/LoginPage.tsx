import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Input, Avatar, StatusBadge, Modal } from '@/components/common';
import { useAuth } from '@/contexts';
import { dataStore, sharedDataStore } from '@/services';
import { User } from '@/types';
import { generateId } from '@/utils';

export const LoginPage: React.FC = () => {
  const [selectedRole, setSelectedRole] = useState<'user' | 'agent' | 'admin' | null>(null);
  const [userName, setUserName] = useState('');
  const [selectedAgentId, setSelectedAgentId] = useState('');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [existingUsers, setExistingUsers] = useState<User[]>([]);
  const [showAddUser, setShowAddUser] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const { loginAsUser, loginAsAgent, loginAsAdmin } = useAuth();
  const navigate = useNavigate();

  const agents = dataStore.getAgents();
  const onlineAgents = agents.filter(a => a.status === 'online');

  useEffect(() => {
    if (selectedRole === 'user') {
      setExistingUsers(dataStore.getUsers());
      const unsubscribe = sharedDataStore.onDataChange(() => {
        setExistingUsers(dataStore.getUsers());
      });
      return unsubscribe;
    }
  }, [selectedRole]);

  const handleRoleSelect = (role: 'user' | 'agent' | 'admin') => {
    setSelectedRole(role);
    setUserName('');
    setSelectedAgentId('');
    setSelectedUser(null);
  };

  const handleStartChat = () => {
    if (selectedRole === 'user') {
      if (selectedUser) {
        loginAsUser(selectedUser.name, selectedUser.id);
        navigate('/user');
      } else if (userName.trim()) {
        loginAsUser(userName.trim());
        navigate('/user');
      }
    } else if (selectedRole === 'agent' && selectedAgentId) {
      loginAsAgent(selectedAgentId);
      navigate('/agent');
    } else if (selectedRole === 'admin') {
      loginAsAdmin();
      navigate('/admin');
    }
  };

  const handleAddUser = () => {
    if (!newUserName.trim()) return;

    const user: User = {
      id: generateId(),
      name: newUserName.trim(),
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${Date.now()}`
    };

    dataStore.createUser(user);
    setShowAddUser(false);
    setNewUserName('');
  };

  const handleSelectUser = (user: User) => {
    setSelectedUser(user);
  };

  const canProceed = () => {
    if (selectedRole === 'user') {
      return selectedUser !== null || userName.trim().length > 0;
    } else if (selectedRole === 'agent') {
      return selectedAgentId !== '';
    }
    return true;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 to-primary/10 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <div className="w-16 h-16 mx-auto mb-4 bg-primary rounded-2xl flex items-center justify-center shadow-lg shadow-primary/30">
            <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-neutral-900">客服在线回复系统</h1>
          <p className="text-neutral-500 mt-2">请选择您的角色进入系统</p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-6">
          {!selectedRole ? (
            <div className="space-y-4">
              <button
                onClick={() => handleRoleSelect('user')}
                className="w-full p-4 border-2 border-neutral-200 rounded-xl hover:border-primary hover:bg-primary/5 transition-all text-left group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-success/10 flex items-center justify-center group-hover:bg-success/20 transition-colors">
                    <svg className="w-6 h-6 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-semibold text-neutral-900">用户</h3>
                    <p className="text-sm text-neutral-500">开始与客服对话，获取帮助</p>
                  </div>
                </div>
              </button>

              <button
                onClick={() => handleRoleSelect('agent')}
                className="w-full p-4 border-2 border-neutral-200 rounded-xl hover:border-primary hover:bg-primary/5 transition-all text-left group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                    <svg className="w-6 h-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-semibold text-neutral-900">客服</h3>
                    <p className="text-sm text-neutral-500">接入会话，回复用户咨询</p>
                  </div>
                </div>
              </button>

              <button
                onClick={() => handleRoleSelect('admin')}
                className="w-full p-4 border-2 border-neutral-200 rounded-xl hover:border-primary hover:bg-primary/5 transition-all text-left group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-warning/10 flex items-center justify-center group-hover:bg-warning/20 transition-colors">
                    <svg className="w-6 h-6 text-warning" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-semibold text-neutral-900">管理员</h3>
                    <p className="text-sm text-neutral-500">管理客服、分配会话、查看统计</p>
                  </div>
                </div>
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <button
                onClick={() => setSelectedRole(null)}
                className="flex items-center gap-1 text-sm text-neutral-500 hover:text-neutral-700 transition-colors"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                返回角色选择
              </button>

              {selectedRole === 'user' && (
                <>
                  <div className="text-center">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-success/10 flex items-center justify-center">
                      <svg className="w-8 h-8 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    </div>
                    <h3 className="text-lg font-semibold text-neutral-900">用户登录</h3>
                    <p className="text-sm text-neutral-500 mt-1">选择账号或输入新昵称</p>
                  </div>

                  {existingUsers.length > 0 && (
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-sm font-medium text-neutral-700">已有账号</p>
                        <Button variant="ghost" size="sm" onClick={() => setShowAddUser(true)}>
                          + 添加新用户
                        </Button>
                      </div>
                      <div className="space-y-2 max-h-60 overflow-y-auto">
                        {existingUsers.map((user) => (
                          <button
                            key={user.id}
                            onClick={() => handleSelectUser(user)}
                            className={`
                              w-full p-3 border-2 rounded-xl flex items-center gap-3 transition-all
                              ${selectedUser?.id === user.id
                                ? 'border-primary bg-primary/5'
                                : 'border-neutral-200 hover:border-primary/50 hover:bg-neutral-50'
                              }
                            `}
                          >
                            <Avatar src={user.avatar} name={user.name} size="sm" />
                            <div className="flex-1 text-left">
                              <p className="text-sm font-medium text-neutral-900">{user.name}</p>
                              <p className="text-xs text-neutral-500">ID: {user.id.slice(0, 8)}...</p>
                            </div>
                            {selectedUser?.id === user.id && (
                              <svg className="w-5 h-5 text-primary" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {existingUsers.length === 0 ? (
                    <div className="p-4 bg-neutral-50 rounded-xl">
                      <p className="text-sm text-neutral-500 text-center mb-3">用户列表为空</p>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setShowAddUser(true)}
                        className="w-full"
                      >
                        + 添加用户
                      </Button>
                    </div>
                  ) : (
                    <div className="relative">
                      <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-neutral-200" />
                      </div>
                      <div className="relative flex justify-center">
                        <span className="px-3 bg-white text-sm text-neutral-400">或</span>
                      </div>
                    </div>
                  )}

                  <Input
                    label="新用户昵称"
                    placeholder="输入新昵称..."
                    value={userName}
                    onChange={(e) => {
                      setUserName(e.target.value);
                      setSelectedUser(null);
                    }}
                    inputSize="lg"
                  />

                  <div className="p-4 bg-neutral-50 rounded-xl">
                    <p className="text-sm font-medium text-neutral-700 mb-2">当前在线客服</p>
                    {onlineAgents.length > 0 ? (
                      <div className="space-y-2">
                        {onlineAgents.map((agent) => (
                          <div key={agent.id} className="flex items-center gap-3">
                            <Avatar src={agent.avatar} name={agent.name} status={agent.status} size="sm" />
                            <div className="flex-1">
                              <p className="text-sm font-medium text-neutral-900">{agent.name}</p>
                              <p className="text-xs text-neutral-500">
                                会话数: {agent.currentConversations}/{agent.maxConversations}
                              </p>
                            </div>
                            <StatusBadge status={agent.status} showText />
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-neutral-500">暂无可⽤客服，您可能需要排队</p>
                    )}
                  </div>

                  <Button
                    variant="primary"
                    size="lg"
                    onClick={handleStartChat}
                    disabled={!canProceed()}
                    className="w-full"
                  >
                    {selectedUser ? `以 ${selectedUser.name} 登录` : '开始对话'}
                  </Button>
                </>
              )}

              {selectedRole === 'agent' && (
                <>
                  <div className="text-center">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-primary/10 flex items-center justify-center">
                      <svg className="w-8 h-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                    </div>
                    <h3 className="text-lg font-semibold text-neutral-900">客服登录</h3>
                    <p className="text-sm text-neutral-500 mt-1">请选择您的账号</p>
                  </div>

                  <div className="space-y-2">
                    {agents.map((agent) => (
                      <button
                        key={agent.id}
                        onClick={() => setSelectedAgentId(agent.id)}
                        className={`
                          w-full p-4 border-2 rounded-xl flex items-center gap-3 transition-all
                          ${selectedAgentId === agent.id
                            ? 'border-primary bg-primary/5'
                            : 'border-neutral-200 hover:border-primary/50 hover:bg-neutral-50'
                          }
                        `}
                      >
                        <Avatar src={agent.avatar} name={agent.name} status={agent.status} />
                        <div className="flex-1 text-left">
                          <p className="font-medium text-neutral-900">{agent.name}</p>
                          <p className="text-xs text-neutral-500">
                            会话数: {agent.currentConversations}/{agent.maxConversations}
                          </p>
                        </div>
                        <StatusBadge status={agent.status} showText />
                        {selectedAgentId === agent.id && (
                          <svg className="w-5 h-5 text-primary" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        )}
                      </button>
                    ))}
                  </div>

                  <Button
                    variant="primary"
                    size="lg"
                    onClick={handleStartChat}
                    disabled={!selectedAgentId}
                    className="w-full"
                  >
                    登录客服工作台
                  </Button>
                </>
              )}

              {selectedRole === 'admin' && (
                <>
                  <div className="text-center">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-warning/10 flex items-center justify-center">
                      <svg className="w-8 h-8 text-warning" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                    </div>
                    <h3 className="text-lg font-semibold text-neutral-900">管理员控制台</h3>
                    <p className="text-sm text-neutral-500 mt-1 mb-4">管理客服、分配会话、查看统计数据</p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div className="p-4 bg-neutral-50 rounded-xl text-center">
                      <p className="text-2xl font-bold text-primary">{agents.length}</p>
                      <p className="text-xs text-neutral-500">总客服数</p>
                    </div>
                    <div className="p-4 bg-neutral-50 rounded-xl text-center">
                      <p className="text-2xl font-bold text-success">{onlineAgents.length}</p>
                      <p className="text-xs text-neutral-500">在线客服</p>
                    </div>
                  </div>

                  <Button
                    variant="primary"
                    size="lg"
                    onClick={handleStartChat}
                    className="w-full"
                  >
                    进入管理后台
                  </Button>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      <Modal
        isOpen={showAddUser}
        onClose={() => setShowAddUser(false)}
        title="添加新用户"
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowAddUser(false)}>
              取消
            </Button>
            <Button
              variant="primary"
              onClick={handleAddUser}
              disabled={!newUserName.trim()}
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
            value={newUserName}
            onChange={(e) => setNewUserName(e.target.value)}
          />
          <p className="text-xs text-neutral-500">
            头像将自动生成，您也可以在管理后台修改
          </p>
        </div>
      </Modal>
    </div>
  );
};
