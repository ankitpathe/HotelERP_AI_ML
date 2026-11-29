import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useHotel } from '../Context/HotelContext';

export const useHotkeys = () => {
  const { activeModal, setActiveModal, setSearchQuery } = useHotel();
  const [lastKeyStroke, setLastKeyStroke] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleKeyDown = (e) => {
      // Tier 1: Global Alt Navigation (Takes highest precedence across the entire application)
      if (e.altKey) {
        switch (e.key) {
          case '1': e.preventDefault(); navigate('/dashboard'); return;
          case '2': e.preventDefault(); navigate('/front-desk'); return;
          case '3': e.preventDefault(); navigate('/bookings'); return;
          case '4': e.preventDefault(); navigate('/rooms'); return;
          case '5': e.preventDefault(); navigate('/restaurant-pos'); return;
          case '6': e.preventDefault(); navigate('/kitchen-kot'); return;
          case 'c':
          case 'C': e.preventDefault(); navigate('/recipes'); return; // Instant switch to Kitchen
          case '7': e.preventDefault(); navigate('/inventory'); return;
          case '8': e.preventDefault(); navigate('/housekeeping'); return;
          case '9': e.preventDefault(); navigate('/maintenance'); return;
          case '0': e.preventDefault(); navigate('/payments'); return;
          case 'p':
          case 'P': 
          case 'v':
          case 'V':
            if (location.pathname === '/kitchen-kot') return;
            e.preventDefault(); navigate('/suppliers'); return;
          case 'e':
          case 'E': e.preventDefault(); navigate('/expenses'); return;
          case 'r':
          case 'R': 
            if (location.pathname === '/kitchen-kot') return;
            e.preventDefault(); navigate('/reports'); return;
          case 's':
          case 'S': e.preventDefault(); navigate('/settings'); return;
          case 'u':
          case 'U': e.preventDefault(); navigate('/staff'); return;
          default: break;
        }
      }

      const key = e.key;

      // Crucial: Intercept function keys F1 through F12 and Escape
      const isFunctionKey = /^F(1[0-2]|[1-9])$/.test(key);
      const isEscape = key === 'Escape';

      if (isFunctionKey || isEscape) {
        // Prevent native browser behavior (e.g., F1 browser help, F5 refresh, F11 fullscreen, F12 devtools)
        e.preventDefault();

        // Allow Escape to propagate so page-level modals (like in Inventory, POS, etc.) can close cleanly
        if (isEscape) {
          if (activeModal) {
            setActiveModal(null);
          }
          return;
        }

        // If on specialized workstation modules (e.g. Dashboard, Inventory, Staff & Roles, Business Reports, POS), allow active module's listener to handle its dedicated operational hotkeys
        const isSpecializedWorkstation = 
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
          location.pathname === '/restaurant-pos' ||
          location.pathname.startsWith('/restaurant') ||
          location.pathname === '/recipes' ||
          location.pathname.startsWith('/recipes') ||
          location.pathname === '/recipe' ||
          location.pathname === '/staff' ||
          location.pathname.startsWith('/staff') ||
          location.pathname.startsWith('/roles') ||
          location.pathname.startsWith('/reports') ||
          location.pathname.startsWith('/business-reports') ||
          location.pathname.startsWith('/new-reservation') ||
          location.pathname.startsWith('/bookings/new');
        if (isSpecializedWorkstation) {
          return;
        }

        e.stopPropagation();

        setLastKeyStroke(key);
        setTimeout(() => setLastKeyStroke(null), 1200);

        switch (key) {
          case 'F1':
            setActiveModal(prev => (prev === 'HELP' ? null : 'HELP'));
            break;

          case 'F2':
            navigate('/bookings/new');
            break;

          case 'F3':
            setActiveModal(prev => (prev === 'ROOM_RACK' ? null : 'ROOM_RACK'));
            break;

          case 'F4':
            setActiveModal(prev => (prev === 'CHECK_IN' ? null : 'CHECK_IN'));
            break;

          case 'F5': {
            // Focus global search input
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
            setActiveModal(prev => (prev === 'HOUSEKEEPING' ? null : 'HOUSEKEEPING'));
            break;

          case 'F7':
            // Allow /recipes module to handle F7 for New Recipe
            if (location.pathname !== '/recipes') {
              setActiveModal(prev => (prev === 'KOT' ? null : 'KOT'));
            }
            break;

          case 'F8':
            setActiveModal(prev => (prev === 'BILLING' ? null : 'BILLING'));
            break;

          case 'F9':
            setActiveModal(prev => (prev === 'PAYMENTS' ? null : 'PAYMENTS'));
            break;

          case 'F11':
            setActiveModal(prev => (prev === 'REPORTS' ? null : 'REPORTS'));
            break;

          case 'F12':
            setActiveModal(prev => (prev === 'DAY_CLOSING' ? null : 'DAY_CLOSING'));
            break;

          case 'Escape':
            if (activeModal) {
              setActiveModal(null);
            } else {
              // Blur active input if any
              if (document.activeElement && typeof document.activeElement.blur === 'function') {
                document.activeElement.blur();
              }
            }
            break;

          default:
            break;
        }
        return;
      }

      // Quick slash or Ctrl+K to search when not typing inside an input
      if ((e.key === '/' || (e.ctrlKey && e.key.toLowerCase() === 'k')) && !['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) {
        const isDashboardHome = location.pathname === '/' || location.pathname === '/dashboard';
        if (isDashboardHome) return; // Allow Dashboard quick search to handle /
        e.preventDefault();
        const searchInput = document.getElementById('global-search-input');
        if (searchInput) {
          searchInput.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown, { capture: true });

    return () => {
      window.removeEventListener('keydown', handleKeyDown, { capture: true });
    };
  }, [activeModal, setActiveModal, setSearchQuery, navigate, location.pathname]);

  return { lastKeyStroke };
};

export default useHotkeys;
