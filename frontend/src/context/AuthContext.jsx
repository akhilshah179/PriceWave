import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { authService, userService } from '../services/api';

const AuthContext = createContext({
  user: null,
  loading: true,
  isAuthenticated: false,
  isAdmin: false,
  login: async () => {},
  loginWithGoogle: async () => {},
  register: async () => {},
  logout: () => {},
  refreshProfile: async () => {},
});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const normalizeProfile = (profile) => {
    if (!profile) return null;
    const roleStr = typeof profile.role === 'string'
      ? profile.role.toLowerCase()
      : (profile.role?.value ? String(profile.role.value).toLowerCase() : 'user');
    return {
      ...profile,
      role: roleStr,
    };
  };

  const initAuth = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const profile = await userService.getProfile();
      const normalized = normalizeProfile(profile);
      if (normalized && normalized.id) {
        localStorage.setItem('userId', normalized.id);
        setUser(normalized);
      } else {
        localStorage.removeItem('token');
        localStorage.removeItem('userId');
        setUser(null);
      }
    } catch (error) {
      console.warn("Auth session validation failed:", error?.message);
      localStorage.removeItem('token');
      localStorage.removeItem('userId');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    initAuth();
  }, [initAuth]);

  const login = async (credentials) => {
    const data = await authService.login(credentials);
    if (!data.access_token) {
      throw new Error("Login failed: no access token received");
    }
    localStorage.setItem('token', data.access_token);
    
    // Immediately fetch full profile with token
    const profile = await userService.getProfile();
    const normalized = normalizeProfile(profile);
    localStorage.setItem('userId', normalized.id);
    setUser(normalized);
    return normalized;
  };

  const loginWithGoogle = async (credential) => {
    const data = await authService.googleLogin(credential);
    if (!data.access_token) {
      throw new Error("Google login failed: no access token received");
    }
    localStorage.setItem('token', data.access_token);
    
    const profile = await userService.getProfile();
    const normalized = normalizeProfile(profile);
    localStorage.setItem('userId', normalized.id);
    setUser(normalized);
    return normalized;
  };

  const register = async (userData) => {
    return await authService.register(userData);
  };

  const refreshProfile = async () => {
    try {
      const profile = await userService.getProfile();
      const normalized = normalizeProfile(profile);
      setUser(normalized);
      return normalized;
    } catch {
      return null;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    setUser(null);
  };

  const isAdmin = Boolean(user && user.role === 'admin');
  const isAuthenticated = Boolean(user && user.id);

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      isAuthenticated,
      isAdmin,
      login,
      loginWithGoogle,
      register,
      logout,
      refreshProfile
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

