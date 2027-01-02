import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('desiDeals_user');
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  });
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState(null);

  // Sync profile details on mount if user is logged in
  useEffect(() => {
    if (user?.token) {
      api.get('/auth/profile')
        .then(res => {
          if (res.data.success) {
            const updated = { ...user, ...res.data.data };
            setUser(updated);
            localStorage.setItem('desiDeals_user', JSON.stringify(updated));
          }
        })
        .catch(() => {
          // If token expired, clear user
          logout();
        });
    }
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    setAuthError(null);
    try {
      const res = await api.post('/auth/login', { email, password });
      if (res.data.success) {
        const userData = res.data.data;
        setUser(userData);
        localStorage.setItem('desiDeals_user', JSON.stringify(userData));
        setLoading(false);
        return { success: true, user: userData };
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed. Please check your credentials.';
      setAuthError(msg);
      setLoading(false);
      return { success: false, message: msg };
    }
  };

  const register = async (name, email, password, phone) => {
    setLoading(true);
    setAuthError(null);
    try {
      const res = await api.post('/auth/register', { name, email, password, phone });
      if (res.data.success) {
        const userData = res.data.data;
        setUser(userData);
        localStorage.setItem('desiDeals_user', JSON.stringify(userData));
        setLoading(false);
        return { success: true, user: userData };
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed. Please try again.';
      setAuthError(msg);
      setLoading(false);
      return { success: false, message: msg };
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('desiDeals_user');
  };

  const updateProfile = async (profileData) => {
    try {
      const res = await api.put('/auth/profile', profileData);
      if (res.data.success) {
        const updated = { ...user, ...res.data.data };
        setUser(updated);
        localStorage.setItem('desiDeals_user', JSON.stringify(updated));
        return { success: true };
      }
    } catch (err) {
      return { success: false, message: err.response?.data?.message || 'Update failed' };
    }
  };

  const addAddress = async (addressData) => {
    try {
      const res = await api.post('/auth/addresses', addressData);
      if (res.data.success) {
        const updated = { ...user, addresses: res.data.data };
        setUser(updated);
        localStorage.setItem('desiDeals_user', JSON.stringify(updated));
        return { success: true, addresses: res.data.data };
      }
    } catch (err) {
      return { success: false, message: err.response?.data?.message || 'Could not add address' };
    }
  };

  const deleteAddress = async (addressId) => {
    try {
      const res = await api.delete(`/auth/addresses/${addressId}`);
      if (res.data.success) {
        const updated = { ...user, addresses: res.data.data };
        setUser(updated);
        localStorage.setItem('desiDeals_user', JSON.stringify(updated));
        return { success: true, addresses: res.data.data };
      }
    } catch (err) {
      return { success: false, message: err.response?.data?.message || 'Could not delete address' };
    }
  };

  const isAdmin = user?.role === 'admin';

  const googleLogin = async (credential) => {
    setAuthError(null);
    try {
      const res = await api.post('/auth/google', { credential });
      if (res.data?.success) {
        const userData = res.data.data;
        setUser(userData);
        localStorage.setItem('desiDeals_user', JSON.stringify(userData));
        return { success: true, user: userData };
      }
      return { success: false, message: res.data?.message || 'Google login failed' };
    } catch (err) {
      const msg = err.response?.data?.message || 'Google login failed';
      setAuthError(msg);
      return { success: false, message: msg };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        authError,
        isAdmin,
        login,
        googleLogin,
        register,
        logout,
        updateProfile,
        addAddress,
        deleteAddress
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
