import React, { createContext, useContext } from 'react';
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { useAuthContext } from '../Context/AuthProvider';
import { USER_ROLES } from '../Config/rbacConfig';
import LoginPage from '../Components/Auth/LoginPage';
import SignupPage from '../Components/Auth/SignupPage';
import ForgotPassword from '../Pages/ForgotPassword';
import RoomMenuPage from '../Pages/RoomMenuPage';
import NotFound from '../Utils/NotFound';
import { UserRoute } from './UserRoute';

export { ForgotPassword, NotFound };

export const RouterContext = createContext(null);

export const useRouter = () => {
  const navigate = useNavigate();
  const location = useLocation();
  return { navigate, location, currentRoute: location.pathname };
};

/**
 * Root Redirect: Dispatches to role-permitted default route (/front-desk for STAFF, /dashboard for MANAGERS/OWNERS), or /login if unauthenticated
 */
export const RootRedirect = () => {
  const { isAuthenticated, loading, user } = useAuthContext();

  if (loading) {
    return null;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const defaultPath = user?.role === USER_ROLES.STAFF ? '/front-desk' : '/dashboard';
  return <Navigate to={defaultPath} replace />;
};

/**
 * Top-Level Route Tree
 */
export const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Auth Routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      {/* Public In-Room QR Dining Menu (No Login Required) */}
      <Route path="/room-menu" element={<RoomMenuPage />} />
      <Route path="/room-menu/:roomId" element={<RoomMenuPage />} />

      {/* Clean Top-Level Hotel Module Routes Mounted at Base Layout */}
      {UserRoute}

      {/* Global 404 Fallback */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export const RouterProvider = ({ children }) => {
  return <>{children}</>;
};

export default AppRoutes;
