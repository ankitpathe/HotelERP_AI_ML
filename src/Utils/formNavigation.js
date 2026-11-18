import { useEffect } from 'react';

/**
 * Safe scroll helper to keep focused input visible below sticky headers
 * @param {HTMLElement} element - The DOM element to scroll into view
 * @param {number} offset - Minimum clearance in pixels from the top of the viewport (default 80px for sticky TopHeader)
 */
export const scrollElementIntoSafeView = (element, offset = 80) => {
  if (!element || typeof element.getBoundingClientRect !== 'function') return;
  const rect = element.getBoundingClientRect();
  const isOutOfViewAbove = rect.top < offset;
  const isOutOfViewBelow = rect.bottom > window.innerHeight - 20;

  if (isOutOfViewAbove) {
    // If hidden behind the sticky TopHeader, shift scroll container up with safe margin
    const scrollParent =
      element.closest('#main-scroll-container') ||
      element.closest('.overflow-y-auto') ||
      window;
    const diff = offset - rect.top + 16;
    if (scrollParent === window || typeof scrollParent.scrollBy !== 'function') {
      window.scrollBy({ top: -diff, behavior: 'smooth' });
    } else {
      scrollParent.scrollBy({ top: -diff, behavior: 'smooth' });
    }
  } else if (isOutOfViewBelow) {
    if (typeof element.scrollIntoView === 'function') {
      element.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }
};

/**
 * Form-Wide Enter-to-Next Handler
 * Pressing Enter inside an input advances focus to the next input, select, or submit button.
 *
 * @param {KeyboardEvent} e - The keyboard event
 */
export const handleFormKeyDown = (e) => {
  // Only intercept 'Enter' key inside inputs, selects, and textareas (except multiline textareas where user wants a new line)
  if (e.key !== 'Enter') return;
  if (e.target.tagName === 'TEXTAREA' && !e.ctrlKey) return; // Allow normal Enter in textareas unless Ctrl+Enter

  const activeEl = e.target;
  const isInput =
    ['INPUT', 'SELECT', 'TEXTAREA'].includes(activeEl?.tagName) ||
    activeEl?.getAttribute('data-moliaan-select') === 'true';
  if (!isInput) return;

  const form =
    activeEl.closest('form') ||
    activeEl.closest('[data-form-container="true"]') ||
    activeEl.closest('.form-container') ||
    activeEl.closest('[role="dialog"]') ||
    document;

  if (!form) return;

  // Find all focusable inputs, selects, custom dropdowns, and primary action buttons in visual sequence
  const focusableSelector =
    'input:not([type="hidden"]):not([disabled]):not([readonly]), select:not([disabled]), textarea:not([disabled]), [data-moliaan-select="true"]:not([disabled]), button[type="submit"], [data-submit-btn="true"]';

  const focusable = Array.from(form.querySelectorAll(focusableSelector)).filter((el) => {
    return (
      (el.offsetParent !== null || el.getClientRects().length > 0) &&
      !el.hasAttribute('disabled') &&
      el.getAttribute('aria-hidden') !== 'true' &&
      window.getComputedStyle(el).display !== 'none' &&
      window.getComputedStyle(el).visibility !== 'hidden'
    );
  });

  const index = focusable.indexOf(activeEl);
  if (index > -1 && index < focusable.length - 1) {
    e.preventDefault();
    const nextElement = focusable[index + 1];
    nextElement.focus();
    if (
      nextElement.tagName === 'INPUT' &&
      !['checkbox', 'radio', 'button', 'submit'].includes(nextElement.type) &&
      typeof nextElement.select === 'function'
    ) {
      nextElement.select(); // Auto-select text if it's an input
    }
    // Safe scroll to keep focused input visible below header
    scrollElementIntoSafeView(nextElement);
  } else if (index === focusable.length - 1) {
    // If it's the last input/button, trigger submission / proceed to next step
    e.preventDefault();
    const submitBtn =
      form.querySelector('[data-submit-btn="true"]') ||
      form.querySelector('button[type="submit"]') ||
      (focusable[index].tagName === 'BUTTON' ? focusable[index] : null);
    if (submitBtn && submitBtn !== activeEl) {
      submitBtn.click();
    } else {
      activeEl.click();
    }
  }
};

/**
 * React Hook for automated form Enter-to-Next focus navigation
 *
 * @param {React.RefObject} containerRef - Reference to the container
 * @param {boolean} isEnabled - Whether the hook is active
 */
export function useFormEnterNavigation(containerRef, isEnabled = true) {
  useEffect(() => {
    if (!isEnabled) return;

    const onKeyDown = (e) => {
      if (e.key !== 'Enter') return;
      handleFormKeyDown(e);
    };

    const target = containerRef?.current || window;
    target.addEventListener('keydown', onKeyDown);
    return () => target.removeEventListener('keydown', onKeyDown);
  }, [containerRef, isEnabled]);
}

export default handleFormKeyDown;
