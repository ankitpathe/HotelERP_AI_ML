import React from 'react';
import { Navigate, useLocation, Outlet } from 'react-router-dom';
import { useAuthContext } from '../Context/AuthProvider';
import { useHotelContext } from '../Context/HotelContext';
import Loader from '../Utils/Loader';

export { Loader };

/**
 * Guarded route intercepting unauthenticated or loading staff sessions.
 * Preserves attempted target location in state for seamless post-login redirect.
 */
export const PrivateRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuthContext();
  const location = useLocation();

  if (loading) {
    return <Loader />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children ? children : <Outlet />;
};

export default PrivateRoute;
