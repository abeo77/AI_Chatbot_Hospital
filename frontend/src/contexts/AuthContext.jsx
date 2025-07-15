import React, { createContext, useContext, useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import authFetch from '../utils/authFetch';
import { useTranslation } from 'react-i18next';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const { t } = useTranslation();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is already logged in (e.g., from session storage or token)
    const checkAuthStatus = async () => {
      try {
        // You can implement token validation here
        const savedUser = localStorage.getItem('user');
        if (savedUser) {
          setUser(JSON.parse(savedUser));
        }
      } catch (error) {
        console.error(t('errors.authCheckFailed', { defaultValue: 'Auth check failed:' }), error);
      } finally {
        setLoading(false);
      }
    };

    checkAuthStatus();
  }, [t]);

  const login = async (username, password) => {
    try {
      const response = await fetch('/api/v1/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ username, password })
      });

      const data = await response.json();

      if (response.ok) {
        const userData = {
          username: data.user?.username || username,
          name: data.user?.name || data.user?.username || t('user.defaultName', { defaultValue: 'User' }),
          role: data.user?.role || t('user.defaultRole', { defaultValue: 'User' }),
          department: data.user?.department || ''
        };

        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
        localStorage.setItem('token', data.access_token);
        return { success: true };
      } else {
        return {
          success: false,
          error:
            data.detail ||
            data.error ||
            t('errors.loginFailed', { defaultValue: 'Login failed. Please check your credentials.' })
        };
      }
    } catch (error) {
      console.error(t('errors.loginError', { defaultValue: 'Login error:' }), error);
      return {
        success: false,
        error: t('errors.loginGeneric', { defaultValue: 'An error occurred during login. Please try again.' })
      };
    }
  };

  const logout = async () => {
    try {
      // Call logout endpoint if needed
      await authFetch('/api/v1/auth/logout', { method: 'POST' });
    } catch (error) {
      console.error(t('errors.logoutError', { defaultValue: 'Logout error:' }), error);
    } finally {
      setUser(null);
      localStorage.removeItem('user');
    }
  };

  const value = {
    user,
    login,
    logout,
    loading,
    isAuthenticated: !!user
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

AuthProvider.propTypes = {
  children: PropTypes.node
};
