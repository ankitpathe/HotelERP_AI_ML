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
      behavior: 'auto'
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
      // Tier 1: Global Alt Navigation (Takes highest precedence across the entire application)
      if (e.altKey) {
        switch (e.key) {
          case '1': e.preventDefault(); navigate('/dashboard'); return;
          case '2': e.preventDefault(); navigate('/front-desk'); return;
          case '3': e.preventDefault(); navigate('/bookings'); return;
          case '4': e.preventDefault(); navigate('/rooms'); return;
          case '5': e.preventDefault(); navigate('/restaurant-pos'); return;
          case '6': e.preventDefault(); navigate('/kitchen-kot'); return; // Instant switch to Kitchen
          case '7': e.preventDefault(); navigate('/inventory'); return;
          case '8': e.preventDefault(); navigate('/housekeeping'); return;
          case '9': e.preventDefault(); navigate('/maintenance'); return;
          case '0': e.preventDefault(); navigate('/payments'); return;
          case 'p':
          case 'P': e.preventDefault(); navigate('/suppliers'); return;
          case 'e':
          case 'E': e.preventDefault(); navigate('/expenses'); return;
          case 'r':
          case 'R': e.preventDefault(); navigate('/reports'); return;
          case 's':
          case 'S': e.preventDefault(); navigate('/settings'); return;
          case 'u':
          case 'U': e.preventDefault(); navigate('/staff'); return;
          default: break;
        }
      }

      // Tier 2: Function Keys Handling
      const key = e.key;
      const isFunctionKey = /^F(1[0-2]|[1-9])$/.test(key);
      const isEscape = key === 'Escape';

      if (isFunctionKey || isEscape) {
        // Prevent default browser behavior (e.g. F1 help, F5 refresh, F11 fullscreen, F12 devtools)
        e.preventDefault();

        // Allow Escape to propagate so page-level modals (like in Inventory, Reports, POS) can close cleanly
        if (isEscape) {
          setActiveModal((prev) => (prev ? null : prev));
          return;
        }

        // If on specialized workstation modules, allow active module's listener to handle its dedicated operational hotkeys
        const isSpecializedModule =
          location.pathname === '/' ||
          location.pathname === '/dashboard' ||
          location.pathname === '/inventory' ||
          location.pathname.startsWith('/inventory') ||
          location.pathname === '/housekeeping' ||
          location.pathname === '/room-cleaning' ||
          location.pathname === '/cleaning' ||
          location.pathname === '/maintenance' ||
          location.pathname === '/repairs' ||
          location.pathname === '/repairs-fixes' ||
          location.pathname === '/recipes' ||
          location.pathname.startsWith('/recipes') ||
          location.pathname === '/recipe' ||
          location.pathname === '/restaurant-pos' ||
          location.pathname.startsWith('/new-reservation') ||
          location.pathname.startsWith('/bookings/new');

        if (isSpecializedModule) {
          return;
        }

        e.stopPropagation();

        switch (key) {
          case 'F1':
            setActiveModal((prev) => (prev === 'HELP' ? null : 'HELP'));
            break;

          case 'F2':
            navigate('/bookings/new');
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
            // Allow /recipes module to handle F7 for New Recipe Draft
            if (location.pathname !== '/recipes') {
              navigate('/restaurant-pos');
            }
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
