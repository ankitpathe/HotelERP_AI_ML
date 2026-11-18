import React, { useState, useRef, useEffect, forwardRef } from 'react';
import { ChevronDown, Check } from 'lucide-react';

export const MoliaanSelect = forwardRef(({
  label,
  value,
  onChange,
  options = [],
  placeholder = 'Select option',
  icon: Icon,
  disabled = false,
  error = false,
  className = '',
  buttonClassName = '',
  menuClassName = '',
  size = 'md', // 'sm' | 'md'
  id,
  name,
  onFocus,
  onBlur,
  nextFocusId,
  tabIndex = 0,
  ...rest
}, ref) => {
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const containerRef = useRef(null);
  const listRef = useRef(null);

  const selectedOption = options.find((opt) =>
    opt && typeof opt === 'object' && opt.value !== undefined
      ? String(opt.value) === String(value)
      : String(opt) === String(value)
  );

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Sync highlighted index when opened
  useEffect(() => {
    if (isOpen) {
      const idx = options.findIndex((opt) =>
        opt && typeof opt === 'object' && opt.value !== undefined
          ? String(opt.value) === String(value)
          : String(opt) === String(value)
      );
      setHighlightedIndex(idx >= 0 ? idx : 0);
    }
  }, [isOpen, value, options]);

  const advanceFocus = () => {
    setTimeout(() => {
      if (nextFocusId) {
        const nextEl = document.getElementById(nextFocusId);
        if (nextEl) {
          nextEl.focus();
          if (nextEl.type !== 'date' && typeof nextEl.select === 'function') {
            try { nextEl.select(); } catch (_) {}
          }
          return;
        }
      }
      if (containerRef.current) {
        const btn = containerRef.current.querySelector('button[data-moliaan-select="true"]');
        if (btn) {
          const form =
            btn.closest('form') ||
            btn.closest('[data-form-container="true"]') ||
            btn.closest('.form-container') ||
            btn.closest('[role="dialog"]') ||
            document;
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
          const idx = focusable.indexOf(btn);
          if (idx >= 0 && idx < focusable.length - 1) {
            const nextEl = focusable[idx + 1];
            nextEl.focus();
            if (nextEl.type !== 'date' && typeof nextEl.select === 'function') {
              try { nextEl.select(); } catch (_) {}
            }
          }
        }
      }
    }, 40);
  };

  const handleSelect = (selected, shouldAdvance = false) => {
    if (disabled) return;
    const optVal =
      selected && typeof selected === 'object' && selected.value !== undefined
        ? selected.value
        : selected;

    if (typeof onChange === 'function') {
      try {
        onChange(optVal);
      } catch (err) {
        if (
          err instanceof TypeError &&
          (err.message.includes('target') || err.message.includes('value') || err.message.includes('undefined'))
        ) {
          onChange({
            target: { value: optVal, name: name || id || label },
            currentTarget: { value: optVal, name: name || id || label },
            value: optVal,
          });
        } else {
          throw err;
        }
      }
    }
    setIsOpen(false);
    if (shouldAdvance) {
      advanceFocus();
    }
  };

  const handleKeyDown = (e) => {
    if (disabled) return;

    if (isOpen) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        e.stopPropagation();
        setHighlightedIndex((prev) => (prev < options.length - 1 ? prev + 1 : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        e.stopPropagation();
        setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : options.length - 1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        if (highlightedIndex >= 0 && options[highlightedIndex] !== undefined) {
          handleSelect(options[highlightedIndex], true);
        } else {
          setIsOpen(false);
          advanceFocus();
        }
      } else if (e.key === ' ') {
        e.preventDefault();
        e.stopPropagation();
        if (highlightedIndex >= 0 && options[highlightedIndex] !== undefined) {
          handleSelect(options[highlightedIndex], false);
        } else {
          setIsOpen(false);
        }
      } else if (e.key === 'Tab') {
        setIsOpen(false);
        // Allow Tab to move focus naturally to next element
      } else if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setIsOpen(false);
      }
    } else {
      // When dropdown is closed: Space, ArrowDown, or Alt+ArrowDown opens it.
      if (e.key === ' ' || e.key === 'ArrowDown' || (e.altKey && (e.key === 'ArrowDown' || e.key === 'ArrowUp'))) {
        e.preventDefault();
        e.stopPropagation();
        setIsOpen(true);
      } else if (e.key === 'Enter') {
        // When closed, Enter advances to next field (standard POS form navigation)
        e.preventDefault();
        e.stopPropagation();
        advanceFocus();
      }
    }
  };

  const sizeClasses =
    size === 'sm'
      ? 'h-8 px-2.5 py-1 text-xs rounded-lg'
      : 'h-9 px-3 py-1.5 text-xs rounded-xl';

  return (
    <div className={`relative ${className}`} ref={containerRef}>
      {label && (
        <label className="block text-[11px] font-semibold text-slate-700 mb-1">
          {label}
        </label>
      )}

      {/* Trigger Button */}
      <button
        ref={ref}
        type="button"
        id={id}
        name={name}
        tabIndex={tabIndex}
        aria-expanded={isOpen}
        disabled={disabled}
        data-moliaan-select="true"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        onKeyDown={handleKeyDown}
        onFocus={onFocus}
        onBlur={onBlur}
        {...rest}
        className={`w-full bg-white border font-medium flex items-center justify-between gap-1.5 transition-all shadow-2xs outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 focus:ring-offset-1 ${sizeClasses} ${
          error
            ? 'border-rose-400 ring-2 ring-rose-100'
            : isOpen
            ? 'border-blue-600 ring-2 ring-blue-100'
            : 'border-slate-300 hover:border-slate-400'
        } ${disabled ? 'bg-slate-50 text-slate-400 cursor-not-allowed' : 'text-slate-800 cursor-pointer'} ${buttonClassName}`}
      >
        <div className="flex items-center gap-1.5 truncate">
          {Icon && <Icon className="w-3.5 h-3.5 text-slate-400 shrink-0" />}
          {selectedOption ? (
            typeof selectedOption === 'object' && selectedOption.badgeClass ? (
              <span className={`px-2 py-0.5 rounded-md font-bold text-[10px] ${selectedOption.badgeClass}`}>
                {selectedOption.label || selectedOption.value}
              </span>
            ) : typeof selectedOption === 'object' && selectedOption.avatar ? (
              <span className="flex items-center gap-1.5 truncate">
                <span className="w-4 h-4 rounded-full bg-blue-100 text-blue-700 text-[9px] font-bold inline-flex items-center justify-center shrink-0">
                  {selectedOption.avatar}
                </span>
                <span className="truncate">{selectedOption.label || selectedOption.value}</span>
              </span>
            ) : (
              <span className="truncate">
                {typeof selectedOption === 'object' && selectedOption.label !== undefined
                  ? selectedOption.label
                  : selectedOption}
              </span>
            )
          ) : (
            <span className={value !== undefined && value !== '' ? 'truncate text-slate-800 font-semibold' : 'text-slate-400'}>
              {value !== undefined && value !== '' ? value : placeholder}
            </span>
          )}
        </div>
        <ChevronDown
          className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-blue-600' : 'text-slate-400'
          }`}
        />
      </button>

      {/* Custom Elevated Popup Menu */}
      {isOpen && (
        <div
          ref={listRef}
          className={`absolute z-50 left-0 right-0 mt-1 bg-white/95 backdrop-blur-md border border-slate-200/90 rounded-xl shadow-xl p-1 max-h-56 overflow-y-auto min-w-full animate-in fade-in zoom-in-95 duration-100 ${menuClassName}`}
        >
          {options.map((option, index) => {
            const optVal =
              option && typeof option === 'object' && option.value !== undefined
                ? option.value
                : option;
            const optLabel =
              option && typeof option === 'object' && option.label !== undefined
                ? option.label
                : option;
            const isSelected = String(optVal) === String(value);
            const isHighlighted = index === highlightedIndex;

            return (
              <div
                key={index}
                onClick={() => handleSelect(option)}
                onMouseEnter={() => setHighlightedIndex(index)}
                className={`px-2.5 py-1.5 text-xs rounded-lg flex items-center justify-between cursor-pointer transition-colors ${
                  isSelected
                    ? 'bg-blue-50 text-blue-700 font-semibold'
                    : isHighlighted
                    ? 'bg-slate-100/80 text-slate-900'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-2 truncate">
                  {option && typeof option === 'object' && option.avatar ? (
                    <div className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 text-[10px] font-bold flex items-center justify-center shrink-0">
                      {option.avatar}
                    </div>
                  ) : null}
                  {option && typeof option === 'object' && option.icon ? (
                    <option.icon className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  ) : null}
                  {option && typeof option === 'object' && option.badgeClass ? (
                    <span className={`px-2 py-0.5 rounded-md font-bold text-[10px] ${option.badgeClass}`}>
                      {optLabel}
                    </span>
                  ) : (
                    <span className="truncate">{optLabel}</span>
                  )}
                </div>
                {isSelected && <Check className="w-3.5 h-3.5 text-blue-600 shrink-0" />}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
});

MoliaanSelect.displayName = 'MoliaanSelect';

export default MoliaanSelect;
