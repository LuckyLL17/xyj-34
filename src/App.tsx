import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, WebSocketProvider, ChatProvider, useAuth } from '@/contexts';
import { LoginPage, UserChatPage, AgentChatPage, AdminPage } from '@/pages';

const ProtectedRoute: React.FC<{ children: React.ReactNode; allowedRoles?: string[] }> = ({ 
  children, 
  allowedRoles 
}) => {
  const { isAuthenticated, role } = useAuth();
  
  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  if (allowedRoles && role && !allowedRoles.includes(role)) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

const AppRoutes: React.FC = () => {
  const { isAuthenticated, role } = useAuth();

  return (
    <Routes>
      <Route 
        path="/" 
        element={
          isAuthenticated ? (
            <Navigate 
              to={role === 'user' ? '/user' : role === 'agent' ? '/agent' : '/admin'} 
              replace 
            />
          ) : (
            <LoginPage />
          )
        } 
      />
      
      <Route
        path="/user"
        element={
          <ProtectedRoute allowedRoles={['user']}>
            <ChatProvider>
              <UserChatPage />
            </ChatProvider>
          </ProtectedRoute>
        }
      />
      
      <Route
        path="/agent"
        element={
          <ProtectedRoute allowedRoles={['agent']}>
            <ChatProvider>
              <AgentChatPage />
            </ChatProvider>
          </ProtectedRoute>
        }
      />
      
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminPage />
          </ProtectedRoute>
        }
      />
      
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <WebSocketProvider>
          <AppRoutes />
        </WebSocketProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
