import React, { useEffect } from 'react';
import { Navigate, useLocation, Outlet } from 'react-router-dom';
import { useAuthContext } from '../Context/AuthProvider';
import { useHotelContext } from '../Context/HotelContext';
import { checkPermission, getFallbackPath, USER_ROLES } from '../Config/rbacConfig';
import Loader from '../Utils/Loader';

/**
 * Enterprise Protected Route Guard
 * Enforces Role-Based Access Control (RBAC), blocking unauthorized route access immediately
 * and triggering security alert feedback with safe fallback redirection:
 * - Unauthenticated -> /login
 * - Staff (disallowed) -> /front-desk
 * - Manager (disallowed) -> /dashboard
 */
export const ProtectedRoute = ({ children, allowedRoles, fallback }) => {
  const { user, isAuthenticated, loading } = useAuthContext();
  const location = useLocation();

  let notify = null;
  try {
    const hotelCtx = useHotelContext();
    notify = hotelCtx?.notify;
  } catch {
    // HotelContext fallback if unmounted
  }

  // Determine permission based on explicitly provided roles or route-level access map
  const isAuthorized = allowedRoles
    ? (Array.isArray(allowedRoles) && allowedRoles.includes(user?.role))
    : checkPermission(user?.role, location.pathname);

  // Safe fallback path resolution
  const safeFallback = user?.role === USER_ROLES.STAFF ? '/front-desk' : '/dashboard';
  const targetFallback = fallback || getFallbackPath(location.pathname, user?.role) || safeFallback;

  // Trigger transient red security alert toast upon unauthorized route intercept
  useEffect(() => {
    if (!loading && isAuthenticated && !isAuthorized) {
      if (typeof notify === 'function') {
        notify('Access Denied: You do not have permission to view this module.', 'error');
      }
    }
  }, [isAuthorized, loading, isAuthenticated, notify]);

  // Loading state
  if (loading) {
    return <Loader />;
  }

  // Unauthenticated -> redirect to login preserving intended target
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Unauthorized access -> immediately block and redirect to safe fallback route
  if (!isAuthorized) {
    return <Navigate to={targetFallback} replace />;
  }

  // Authorized -> render nested route outlet or children
  return children ? children : <Outlet />;
};

export default ProtectedRoute;
