import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { API_ENDPOINTS } from '../config/api';
import { saveTokens, clearTokens, saveUser, getUser } from '../services/storage';

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const storedUser = await getUser();
      if (storedUser) {
        const response = await api.get(API_ENDPOINTS.AUTH.ME);
        setUser(response.data.data);
        await saveUser(response.data.data);
      }
    } catch (error) {
      console.error('Load user error:', error);
      await clearTokens();
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      const response = await api.post(API_ENDPOINTS.AUTH.LOGIN, {
        email,
        password
      });

      const { user, tokens } = response.data.data;

      await saveTokens(tokens.accessToken, tokens.refreshToken);
      await saveUser(user);
      setUser(user);

      return { success: true, user };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Login failed'
      };
    }
  };

  const register = async (tenantSlug, userData) => {
    try {
      const response = await api.post(
        API_ENDPOINTS.AUTH.REGISTER(tenantSlug),
        userData
      );

      return { success: true, data: response.data.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Registration failed'
      };
    }
  };

  const logout = async () => {
    try {
      await api.post(API_ENDPOINTS.AUTH.LOGOUT);
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      await clearTokens();
      setUser(null);
    }
  };

  const hasRole = (roleName) => {
    if (!user || !user.roles) return false;
    return user.roles.some(role => role.name === roleName);
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    hasRole,
    isAuthenticated: !!user
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
