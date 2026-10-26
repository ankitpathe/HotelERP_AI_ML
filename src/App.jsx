import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useHotelContext } from './Context/HotelContext';
import AppRoutes from './Routes/RouterContext';

/**
 * ScrollToTop: Automatically scrolls the viewport to top whenever the route pathname changes
 */
export const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'smooth'
    });
  }, [pathname]);

  return null;
};

/**
 * KeyboardListener: Top-level interceptor canceling native browser function keys
 * and dispatching Moliaan Hotel ERP operations
 */
export const KeyboardListener = ({ children }) => {
  const { setActiveModal } = useHotelContext();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleGlobalKeyDown = (e) => {
      const key = e.key;
      const isFunctionKey = /^F(1[0-2]|[1-9])$/.test(key);
      const isEscape = key === 'Escape';

      if (isFunctionKey || isEscape) {
        // Prevent default browser behavior (e.g. F1 help, F5 refresh, F11 fullscreen, F12 devtools)
        e.preventDefault();

        // If on specialized modules, allow the active module's listener to handle its dedicated hotkeys
        const customHotkeyRoutes = ['/reservations', '/reservation-calendar', '/front-desk', '/new-reservation', '/corporate-booking', '/rooms', '/availability-search', '/login', '/signup', '/restaurant-pos', '/kitchen-kot', '/kot-kitchen', '/inventory', '/inventory/stock-in', '/stock-in', '/purchase/add-supplier', '/add-supplier', '/housekeeping', '/maintenance', '/payments', '/expenses', '/reports', '/staff', '/staff-users', '/staff/roles', '/staff-users/roles', '/staff/roles/add', '/staff-users/roles/add', '/settings', '/settings/rooms', '/settings/room-rates'];
        if (customHotkeyRoutes.includes(location.pathname)) {
          return;
        }

        e.stopPropagation();

        switch (key) {
          case 'F1':
            setActiveModal((prev) => (prev === 'HELP' ? null : 'HELP'));
            break;

          case 'F2':
            setActiveModal((prev) => (prev === 'NEW_BOOKING' ? null : 'NEW_BOOKING'));
            break;

          case 'F3':
            navigate('/rooms');
            break;

          case 'F4':
            navigate('/front-desk');
            break;

          case 'F5': {
            const searchInput = document.getElementById('global-search-input');
            if (searchInput) {
              searchInput.focus();
              searchInput.select();
            } else {
              setActiveModal('SEARCH');
            }
            break;
          }

          case 'F6':
            navigate('/housekeeping');
            break;

          case 'F7':
            navigate('/restaurant-pos');
            break;

          case 'F8':
            setActiveModal((prev) => (prev === 'BILLING' ? null : 'BILLING'));
            break;

          case 'F9':
            navigate('/payments');
            break;

          case 'F11':
            navigate('/reports');
            break;

          case 'F12':
            setActiveModal((prev) => (prev === 'DAY_CLOSING' ? null : 'DAY_CLOSING'));
            break;

          case 'Escape':
            setActiveModal(null);
            if (document.activeElement && typeof document.activeElement.blur === 'function') {
              document.activeElement.blur();
            }
            break;

          default:
            break;
        }
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown, { capture: true });
    return () => {
      window.removeEventListener('keydown', handleGlobalKeyDown, { capture: true });
    };
  }, [setActiveModal, navigate, location.pathname]);

  return <>{children}</>;
};

/**
 * Root Application Container
 */
export function App() {
  return (
    <KeyboardListener>
      <ScrollToTop />
      <AppRoutes />
    </KeyboardListener>
  );
}

export default App;
