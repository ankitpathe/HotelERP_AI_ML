import { useEffect } from 'react';
import { scrollElementIntoSafeView } from '../Utils/formNavigation';

/**
 * DOM-driven 2D Spatial Keyboard Navigation Hook
 * Allows ArrowUp, ArrowDown, ArrowLeft, ArrowRight to move real DOM focus
 * across visible interactive elements (buttons, inputs, links, selects, [data-nav="true"], [tabindex="0"]).
 *
 * @param {React.RefObject} containerRef - Container DOM reference to scope navigation
 * @param {boolean} isEnabled - Whether spatial navigation is currently active
 */
export function useSpatialNavigation(containerRef, isEnabled = true) {
  useEffect(() => {
    if (!isEnabled) return;

    const handleKeyDown = (e) => {
      // Ignore when typing inside text inputs, textareas, or selects (for Left / Right caret movement)
      const activeEl = document.activeElement;
      const isInput = ['INPUT', 'TEXTAREA', 'SELECT'].includes(activeEl?.tagName);
      
      const isArrowKey = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key);
      if (!isArrowKey) return;

      const container = containerRef?.current || document;
      // Gather all visible interactive elements in DOM order
      const focusableSelector = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]), [data-nav="true"]';
      const elements = Array.from(container.querySelectorAll(focusableSelector))
        .filter((el) => {
          const isVisible = (el.offsetParent !== null || el.getClientRects().length > 0) &&
            !el.hasAttribute('disabled') &&
            el.getAttribute('aria-hidden') !== 'true' &&
            window.getComputedStyle(el).visibility !== 'hidden' &&
            window.getComputedStyle(el).display !== 'none';
          return isVisible;
        });

      if (elements.length === 0) return;

      const currentIndex = elements.indexOf(activeEl);

      // If typing in input, only navigate out if user presses ArrowUp or ArrowDown
      if (isInput && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
        return;
      }

      e.preventDefault();

      let nextIndex = 0;

      if (currentIndex === -1) {
        // If nothing focused, focus the first element
        nextIndex = 0;
      } else {
        const currentRect = activeEl.getBoundingClientRect();
        
        // 2D Spatial Calculation: find the nearest element in the arrow direction
        let bestTarget = null;
        let minDistance = Infinity;

        elements.forEach((target) => {
          if (target === activeEl) return;
          const targetRect = target.getBoundingClientRect();

          let isValidDirection = false;
          let primaryDiff = 0;
          let secondaryDiff = 0;

          if (e.key === 'ArrowRight') {
            isValidDirection = targetRect.left >= currentRect.left + 5;
            primaryDiff = targetRect.left - currentRect.left;
            secondaryDiff = Math.abs(targetRect.top - currentRect.top);
          } else if (e.key === 'ArrowLeft') {
            isValidDirection = targetRect.right <= currentRect.right - 5;
            primaryDiff = currentRect.right - targetRect.right;
            secondaryDiff = Math.abs(targetRect.top - currentRect.top);
          } else if (e.key === 'ArrowDown') {
            isValidDirection = targetRect.top >= currentRect.top + 5;
            primaryDiff = targetRect.top - currentRect.top;
            secondaryDiff = Math.abs(targetRect.left - currentRect.left);
          } else if (e.key === 'ArrowUp') {
            isValidDirection = targetRect.bottom <= currentRect.bottom - 5;
            primaryDiff = currentRect.bottom - targetRect.bottom;
            secondaryDiff = Math.abs(targetRect.left - currentRect.left);
          }

          if (isValidDirection) {
            // Weighted euclidean distance giving priority to the primary direction
            const distance = primaryDiff + (secondaryDiff * 2.5);
            if (distance < minDistance) {
              minDistance = distance;
              bestTarget = target;
            }
          }
        });

        if (bestTarget) {
          bestTarget.focus();
          scrollElementIntoSafeView(bestTarget, 80);
          return;
        }

        // Fallback: Linear cycling if spatial vector fails
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          nextIndex = (currentIndex + 1) % elements.length;
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          nextIndex = (currentIndex - 1 + elements.length) % elements.length;
        }
      }

      const nextEl = elements[nextIndex];
      if (nextEl) {
        nextEl.focus();
        scrollElementIntoSafeView(nextEl, 80);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [containerRef, isEnabled]);
}

export default useSpatialNavigation;
