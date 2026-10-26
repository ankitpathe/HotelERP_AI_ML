import React, { createContext, useContext, useState } from 'react';
import { USER_ROLES, normalizeRole, requiresPinElevation, verifyRolePin } from '../Config/rbacConfig';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  // Read persisted authenticated user from storage or initialize default enterprise merchant session
  const getInitialUser = () => {
    try {
      const savedRole = localStorage.getItem('moliaan_user_role');
      const savedUser = localStorage.getItem('moliaan_auth_user');
      if (savedUser) {
        const parsed = JSON.parse(savedUser);
        if (parsed && parsed.id) {
          return {
            ...parsed,
            role: savedRole ? normalizeRole(savedRole) : normalizeRole(parsed.role)
          };
        }
      }
      if (savedRole) {
        return {
          id: 'EMP-1042',
          name: 'Rahul Sharma',
          role: normalizeRole(savedRole),
          email: 'rahul.sharma@abcgrand.com',
          avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
          hotel: 'ABC Grand Hotel',
          location: 'Chhindwara, MP',
          shift: 'General Shift (09:00 AM - 06:00 PM)',
          terminalId: 'FD-TERM-01',
          isOnline: true
        };
      }
    } catch (e) {
      console.warn('Could not read user from storage', e);
    }

    // Default authentic session: General Manager / Owner
    return {
      id: 'EMP-1042',
      name: 'Rahul Sharma',
      role: USER_ROLES.OWNER,
      email: 'rahul.sharma@abcgrand.com',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
      hotel: 'ABC Grand Hotel',
      location: 'Chhindwara, MP',
      shift: 'General Shift (09:00 AM - 06:00 PM)',
      terminalId: 'FD-TERM-01',
      isOnline: true
    };
  };

  const [user, setUser] = useState(getInitialUser);
  const [isAuthenticated, setIsAuthenticated] = useState(true);
  const [loading, setLoading] = useState(false);

  // Dev role switcher with security PIN gate for upward elevation
  const switchRole = (newRole, pin = null) => {
    const normalized = normalizeRole(newRole);

    // Enforce Security PIN check on upward elevation
    if (requiresPinElevation(user.role, normalized)) {
      if (!verifyRolePin(normalized, pin)) {
        return {
          success: false,
          error: `Elevation to ${normalized} requires a valid security PIN.`
        };
      }
    }

    setUser(prev => {
      const updated = {
        ...prev,
        role: normalized
      };
      try {
        localStorage.setItem('moliaan_user_role', normalized);
        const savedUser = localStorage.getItem('moliaan_auth_user');
        if (savedUser) {
          const parsed = JSON.parse(savedUser);
          localStorage.setItem('moliaan_auth_user', JSON.stringify({ ...parsed, role: normalized }));
        }
      } catch (e) {
        console.warn('Could not persist switched role', e);
      }
      return updated;
    });

    return { success: true, role: normalized };
  };

  // Authenticate user session upon actual login
  const login = (email, password, assignedRole) => {
    setLoading(true);
    setTimeout(() => {
      const role = normalizeRole(assignedRole || user.role);
      const updatedUser = {
        ...user,
        email: email || user.email,
        role
      };
      setUser(updatedUser);
      setIsAuthenticated(true);
      setLoading(false);
      try {
        localStorage.setItem('moliaan_auth_user', JSON.stringify(updatedUser));
        localStorage.setItem('moliaan_user_role', role);
      } catch (e) {
        console.warn('Could not persist session', e);
      }
    }, 200);
    return true;
  };

  // Sign out and clear active session
  const logout = () => {
    setLoading(true);
    setTimeout(() => {
      setIsAuthenticated(false);
      setLoading(false);
      try {
        localStorage.removeItem('moliaan_auth_user');
        localStorage.removeItem('moliaan_user_role');
      } catch (e) {
        console.warn('Could not clear session', e);
      }
    }, 150);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, isAuthenticated, loading, login, logout, switchRole }}>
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
