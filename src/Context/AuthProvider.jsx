import React, { createContext, useContext, useEffect, useState } from 'react';
import { USER_ROLES, normalizeRole, requiresPinElevation, verifyRolePin } from '../Config/rbacConfig';
import api, { getAuthToken, setAuthToken } from './Axios';

const AuthContext = createContext(null);

const DEFAULT_DEMO_USER = {
  id: 'EMP-1042',
  name: 'Rahul Sharma',
  role: USER_ROLES.OWNER,
  email: 'rahul.sharma@abcgrand.com',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
  hotel: 'ABC Grand Hotel',
  propertyCode: 'HOTEL-ABC',
  location: 'Chhindwara, MP',
  shift: 'General Shift (09:00 AM - 06:00 PM)',
  terminalId: 'FD-TERM-01',
  isOnline: true,
};

export const AuthProvider = ({ children }) => {
  const getInitialUser = () => {
    try {
      const savedRole = localStorage.getItem('pench_user_role');
      const savedUser = localStorage.getItem('pench_auth_user');
      if (savedUser) {
        const parsed = JSON.parse(savedUser);
        if (parsed && parsed.id) {
          return {
            ...parsed,
            role: savedRole ? normalizeRole(savedRole) : normalizeRole(parsed.role),
          };
        }
      }
      if (savedRole) {
        return { ...DEFAULT_DEMO_USER, role: normalizeRole(savedRole) };
      }
    } catch (e) {
      console.warn('Could not read user from storage', e);
    }
    return DEFAULT_DEMO_USER;
  };

  const [user, setUser] = useState(getInitialUser);
  const [isAuthenticated, setIsAuthenticated] = useState(true);
  const [loading, setLoading] = useState(false);

  // Sync active JWT session with backend when a token exists
  useEffect(() => {
    const token = getAuthToken();
    if (!token) return;

    let cancelled = false;
    api
      .get('/api/auth/me')
      .then((res) => {
        if (cancelled || !res?.data?.user) return;
        const freshUser = { ...res.data.user, role: normalizeRole(res.data.user.role) };
        setUser(freshUser);
        setIsAuthenticated(true);
        try {
          localStorage.setItem('pench_auth_user', JSON.stringify(freshUser));
          localStorage.setItem('pench_user_role', freshUser.role);
        } catch {}
      })
      .catch((err) => {
        // Clear invalid/expired JWT token if rejected by server
        if (err?.status === 401) {
          setAuthToken('');
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const persistSession = (nextUser, token = '') => {
    if (token) setAuthToken(token);
    setUser(nextUser);
    setIsAuthenticated(true);
    try {
      localStorage.setItem('pench_auth_user', JSON.stringify(nextUser));
      localStorage.setItem('pench_user_role', nextUser.role);
    } catch (e) {
      console.warn('Could not persist session', e);
    }
  };

  // Role switcher with security PIN gate for upward elevation
  const switchRole = (newRole, pin = null) => {
    const normalized = normalizeRole(newRole);

    if (requiresPinElevation(user.role, normalized)) {
      if (!verifyRolePin(normalized, pin)) {
        return {
          success: false,
          error: `Elevation to ${normalized} requires a valid security PIN.`,
        };
      }
    }

    const token = getAuthToken();
    if (token) {
      api
        .post('/api/auth/switch-role', { targetRole: normalized, pin })
        .then((res) => {
          if (res?.data?.token) setAuthToken(res.data.token);
        })
        .catch(() => {});
    }

    setUser((prev) => {
      const updated = { ...prev, role: normalized };
      try {
        localStorage.setItem('pench_user_role', normalized);
        localStorage.setItem('pench_auth_user', JSON.stringify(updated));
      } catch (e) {
        console.warn('Could not persist switched role', e);
      }
      return updated;
    });

    return { success: true, role: normalized };
  };

  // Authenticate via backend API (falls back to offline demo mode only if backend is unreachable)
  const login = async (emailOrPayload, password, assignedRole) => {
    setLoading(true);
    const payload =
      typeof emailOrPayload === 'object' && emailOrPayload !== null
        ? emailOrPayload
        : {
            email: emailOrPayload,
            password,
            method: assignedRole === 'STAFF' && /^\d{4}$/.test(String(password || '')) ? 'PIN' : 'PASSWORD',
            pin: assignedRole === 'STAFF' && /^\d{4}$/.test(String(password || '')) ? String(password) : undefined,
          };

    try {
      const res = await api.post('/api/auth/login', payload);
      const authedUser = {
        ...res.data.user,
        role: normalizeRole(res.data.user.role),
      };
      persistSession(authedUser, res.data.token);
      setLoading(false);
      return { success: true, user: authedUser };
    } catch (err) {
      setLoading(false);
      // Surface real auth rejections (401/403/400/404)
      if (err?.status && err.status < 500) {
        return { success: false, error: err.message };
      }

      // Offline fallback if backend server is not running
      const role = normalizeRole(assignedRole || user.role);
      const fallbackUser = {
        ...user,
        email: payload.email || user.email,
        role,
      };
      persistSession(fallbackUser);
      return { success: true, user: fallbackUser, offline: true };
    }
  };

  const signup = async (signupData) => {
    setLoading(true);
    try {
      const res = await api.post('/api/auth/signup', signupData);
      const createdUser = {
        ...res.data.user,
        role: normalizeRole(res.data.user.role),
      };
      persistSession(createdUser, res.data.token);
      setLoading(false);
      return { success: true, user: createdUser, property: res.data.property };
    } catch (err) {
      setLoading(false);
      if (err?.status && err.status < 500) {
        return { success: false, error: err.message };
      }
      const fallbackUser = {
        ...user,
        name: signupData.gmName,
        hotel: signupData.propertyName,
        location: signupData.cityLocation || 'Headquarters',
        email: signupData.email,
        phone: signupData.phone || '',
        role: USER_ROLES.OWNER,
      };
      persistSession(fallbackUser);
      return { success: true, user: fallbackUser, offline: true };
    }
  };

  const logout = () => {
    setAuthToken('');
    setIsAuthenticated(false);
    try {
      localStorage.removeItem('pench_auth_user');
      localStorage.removeItem('pench_user_role');
    } catch (e) {
      console.warn('Could not clear session', e);
    }
  };

  return (
    <AuthContext.Provider value={{ user, setUser, isAuthenticated, loading, login, signup, logout, switchRole }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const useAuthContext = useAuth;

export default AuthProvider;
