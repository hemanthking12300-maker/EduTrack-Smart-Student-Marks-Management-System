import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';
import { settingsService } from '../services/settingsService';

const AuthContext = createContext(null);

export function getDashboardPathForRole(role) {
  switch (role) {
    case 'ADMIN':
      return '/admin/dashboard';
    case 'TEACHER':
      return '/teacher/dashboard';
    case 'STUDENT':
      return '/student/dashboard';
    case 'PARENT':
      return '/parent/dashboard';
    default:
      return '/login';
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('edutrack_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('edutrack_token'));
  const [collegeName, setCollegeName] = useState('VSB ENGINEERING COLLEGE');

  useEffect(() => {
    settingsService
      .getPublicSettings()
      .then((res) => {
        if (res?.collegeName) setCollegeName(res.collegeName);
      })
      .catch(() => {});
  }, []);

  const persistSession = (authResponse) => {
    const userObj = {
      userId: authResponse.userId,
      username: authResponse.username,
      email: authResponse.email,
      role: authResponse.role,
      displayName: authResponse.displayName,
      profileId: authResponse.profileId,
      linkedStudentId: authResponse.linkedStudentId,
    };
    localStorage.setItem('edutrack_token', authResponse.token);
    localStorage.setItem('edutrack_user', JSON.stringify(userObj));
    setToken(authResponse.token);
    setUser(userObj);
    return userObj;
  };

  const login = async (credentials) => {
    const res = await authService.login(credentials);
    return persistSession(res);
  };

  const register = async (payload) => {
    const res = await authService.register(payload);
    return persistSession(res);
  };

  const logout = async () => {
    await authService.logout();
    localStorage.removeItem('edutrack_token');
    localStorage.removeItem('edutrack_user');
    setToken(null);
    setUser(null);
  };

  const updateUserDisplay = (updates) => {
    setUser((prev) => {
      if (!prev) return prev;
      const merged = { ...prev, ...updates };
      localStorage.setItem('edutrack_user', JSON.stringify(merged));
      return merged;
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token && user),
        collegeName,
        setCollegeName,
        login,
        register,
        logout,
        updateUserDisplay,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
