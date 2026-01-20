// 📁 frontend/src/context/AuthContext.jsx

import { createContext, useContext, useEffect, useState } from 'react';
import { login as loginAPI, register as registerAPI } from '../services/api';

const AuthContext = createContext(null);

// ================================
// CUSTOM HOOK
// ================================
export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }

  return context;
};

// ================================
// PROVIDER
// ================================
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // ================================
  // LOAD USER ON APP START
  // ================================
  useEffect(() => {
    if (typeof window === 'undefined') {
      setLoading(false);
      return;
    }

    try {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);
        if (parsedUser?.token) {
          setUser(parsedUser);
        } else {
          localStorage.removeItem('user');
        }
      }
    } catch {
      localStorage.removeItem('user');
    } finally {
      setLoading(false);
    }
  }, []);

  // ================================
  // REGISTER
  // ================================
  const register = async (userData) => {
    try {
      const res = await registerAPI(userData);
      const data = res?.data?.data;

      if (!data?.user || !data?.token) {
        throw new Error('Invalid register response');
      }

      const userWithToken = { ...data.user, token: data.token };

      setUser(userWithToken);
      localStorage.setItem('user', JSON.stringify(userWithToken));

      return data;
    } catch (err) {
      throw new Error(err?.response?.data?.message || 'Registration failed');
    }
  };

  // ================================
  // LOGIN
  // ================================
  const login = async (credentials) => {
    try {
      const res = await loginAPI(credentials);
      const data = res?.data?.data;

      if (!data?.user || !data?.token) {
        throw new Error('Invalid login response');
      }

      const userWithToken = { ...data.user, token: data.token };

      setUser(userWithToken);
      localStorage.setItem('user', JSON.stringify(userWithToken));

      return data;
    } catch (err) {
      throw new Error(err?.response?.data?.message || 'Login failed');
    }
  };

  // ================================
  // LOGOUT
  // ================================
  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  // ================================
  // HELPERS
  // ================================
  const isAuthenticated = Boolean(user?.token);

  const hasRole = (role) => {
    if (!user?.role) return false;

    if (Array.isArray(user.role)) {
      return user.role.includes(role);
    }

    return user.role.toUpperCase() === role.toUpperCase();
  };

  // ================================
  // CONTEXT VALUE
  // ================================
  const value = {
    user,
    loading,
    login,
    register,
    logout,
    isAuthenticated,
    hasRole,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
