import { useEffect, useState } from 'react';
import { useHotel } from '../Context/HotelContext';

export const useHotkeys = () => {
  const { activeModal, setActiveModal, setSearchQuery } = useHotel();
  const [lastKeyStroke, setLastKeyStroke] = useState(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      const key = e.key;

      // Crucial: Intercept function keys F1 through F12 and Escape
      const isFunctionKey = /^F(1[0-2]|[1-9])$/.test(key);
      const isEscape = key === 'Escape';

      if (isFunctionKey || isEscape) {
        // Prevent native browser behavior (e.g., F1 browser help, F5 refresh, F11 fullscreen, F12 devtools)
        e.preventDefault();
        e.stopPropagation();

        setLastKeyStroke(key);
        setTimeout(() => setLastKeyStroke(null), 1200);

        switch (key) {
          case 'F1':
            setActiveModal(prev => (prev === 'HELP' ? null : 'HELP'));
            break;

          case 'F2':
            setActiveModal(prev => (prev === 'NEW_BOOKING' ? null : 'NEW_BOOKING'));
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
            setActiveModal(prev => (prev === 'KOT' ? null : 'KOT'));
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
  }, [activeModal, setActiveModal, setSearchQuery]);

  return { lastKeyStroke };
};

export default useHotkeys;
