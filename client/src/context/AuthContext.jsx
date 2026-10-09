import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';
import { useNotification } from './NotificationContext';
import { API_ENDPOINTS } from '../constants/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const { notifySuccess, notifyError } = useNotification();

  // Load user on mount
  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const res = await api.get('/auth/check-auth');
      setUser(res.user);
      setIsAuthenticated(true);
    } catch (error) {
      console.error('Check auth failed', error);
      localStorage.removeItem('token');
      setUser(null);
      setIsAuthenticated(false);
    } finally {
      setLoading(false);
    }
  };

  const login = async (formData) => {
    try {
      const res = await api.post(API_ENDPOINTS.AUTH.LOGIN, formData);
      if (res.requires2FA) {
        notifySuccess(res.message);
        return res; // Return early, don't set user yet
      }
      localStorage.setItem('token', res.token);
      setUser(res.user);
      setIsAuthenticated(true);
      notifySuccess('Logged in successfully!');
      return res.user;
    } catch (error) {
      notifyError(error.response?.data?.message || 'Login failed');
      throw error;
    }
  };

  const verifyOtp = async (userId, otp) => {
    try {
      const res = await api.post('/auth/verify-otp', { userId, otp });
      localStorage.setItem('token', res.token);
      setUser(res.user);
      setIsAuthenticated(true);
      notifySuccess('Logged in successfully!');
      return res.user;
    } catch (error) {
      notifyError(error.response?.data?.message || 'OTP verification failed');
      throw error;
    }
  };

  const register = async (formData) => {
    try {
      const res = await api.post(API_ENDPOINTS.AUTH.REGISTER, formData);
      localStorage.setItem('token', res.token);
      setUser(res.user);
      setIsAuthenticated(true);
      notifySuccess('Registration successful!');
      return res.user;
    } catch (error) {
      if (error.response?.data?.errors) {
        error.response.data.errors.forEach(err => notifyError(err.msg));
      } else {
        notifyError(error.response?.data?.message || 'Registration failed');
      }
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setIsAuthenticated(false);
    notifySuccess('Logged out successfully');
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, loading, login, register, logout, checkAuth, setUser, verifyOtp }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
