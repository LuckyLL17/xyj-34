import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Agent, User, AgentStatus } from '@/types';
import { dataStore } from '@/services';
import { generateId, generateVisitorId } from '@/utils';

type Role = 'user' | 'agent' | 'admin';

interface AuthContextType {
  currentUser: User | Agent | null;
  role: Role | null;
  isAuthenticated: boolean;
  loginAsUser: (name: string, existingId?: string) => void;
  loginAsAgent: (agentId: string) => void;
  loginAsAdmin: () => void;
  logout: () => void;
  updateAgentStatus: (status: AgentStatus) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | Agent | null>(null);
  const [role, setRole] = useState<Role | null>(null);

  const loginAsUser = (name: string, existingId?: string) => {
    if (existingId) {
      const existingUser = dataStore.getUser(existingId);
      if (existingUser) {
        setCurrentUser(existingUser);
        setRole('user');
        return;
      }
    }
    
    const user: User = {
      id: generateId(),
      name,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`,
      visitorId: generateVisitorId()
    };
    setCurrentUser(user);
    setRole('user');
    dataStore.createUser(user);
  };

  const loginAsAgent = (agentId: string) => {
    const agent = dataStore.getAgent(agentId);
    if (agent) {
      setCurrentUser(agent);
      setRole('agent');
    }
  };

  const loginAsAdmin = () => {
    const admin: User = {
      id: 'admin',
      name: '管理员',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin'
    };
    setCurrentUser(admin);
    setRole('admin');
  };

  const logout = () => {
    setCurrentUser(null);
    setRole(null);
  };

  const updateAgentStatus = (status: AgentStatus) => {
    if (currentUser && role === 'agent') {
      const agent = currentUser as Agent;
      dataStore.updateAgentStatus(agent.id, status);
      setCurrentUser({ ...agent, status });
    }
  };

  const value: AuthContextType = {
    currentUser,
    role,
    isAuthenticated: currentUser !== null,
    loginAsUser,
    loginAsAgent,
    loginAsAdmin,
    logout,
    updateAgentStatus
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
