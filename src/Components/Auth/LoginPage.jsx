import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../Context/AuthProvider';
import AuthHeroPane from './AuthHeroPane';
import MoliaanSelect from '../Common/MoliaanSelect';
import {
  Building2,
  User,
  Lock,
  Eye,
  EyeOff,
  QrCode,
  Globe,
  Headphones,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  X,
  CheckCircle2,
  Crown,
  KeyRound,
  Hotel,
  BadgeCheck
} from 'lucide-react';

export const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  // Form State
  const [property, setProperty] = useState('ABC Grand Luxury Hotel & Suites (60 Keys) — Chhindwara');
  const [username, setUsername] = useState('rahul01');
  const [password, setPassword] = useState('admin@123');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [language, setLanguage] = useState('English');
  const [showQrModal, setShowQrModal] = useState(false);
  const [toast, setToast] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // Focus Refs for 100% Mouse-Free Keyboard Navigation
  const propertyRef = useRef(null);
  const usernameRef = useRef(null);
  const passwordRef = useRef(null);
  const submitBtnRef = useRef(null);
  const qrBtnRef = useRef(null);

  // Ordered list of focusable field refs
  const fieldOrder = [propertyRef, usernameRef, passwordRef, submitBtnRef];

  // 1. Auto-focus the first field on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      if (propertyRef.current) {
        propertyRef.current.focus();
      }
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  // Handle Toast Auto-Dismiss
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      setToast(null);
    }, 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  // Escape key handler for QR Modal
  useEffect(() => {
    if (!showQrModal) return;
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        setShowQrModal(false);
        qrBtnRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [showQrModal]);

  // Form Submission
  const handleSubmit = (e) => {
    if (e && e.preventDefault) e.preventDefault();

    if (!username.trim() || !password.trim()) {
      setToast({
        type: 'error',
        message: 'Desk Authorization Failed: Enter valid Staff User ID & Security PIN.',
      });
      if (!username.trim()) {
        usernameRef.current?.focus();
      } else {
        passwordRef.current?.focus();
      }
      return;
    }

    setIsLoading(true);

    // Call Auth Provider login
    login(username, password);

    setToast({
      type: 'success',
      message: 'Credentials Verified! Initializing Front Desk Operations Center...',
    });

    setTimeout(() => {
      setIsLoading(false);
      navigate('/dashboard');
    }, 450);
  };

  // Keyboard navigation between fields
  const handleKeyDown = (e, currentIndex) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (currentIndex === 0) {
        usernameRef.current?.focus();
        usernameRef.current?.select();
      } else if (currentIndex === 1) {
        passwordRef.current?.focus();
        passwordRef.current?.select();
      } else if (currentIndex === 2) {
        handleSubmit(e);
      } else if (currentIndex === 3) {
        handleSubmit(e);
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      if (e.target.tagName !== 'SELECT' || e.altKey) {
        e.preventDefault();
        const nextIdx = (currentIndex + 1) % fieldOrder.length;
        fieldOrder[nextIdx].current?.focus();
        if (fieldOrder[nextIdx].current?.tagName === 'INPUT') {
          fieldOrder[nextIdx].current?.select();
        }
      }
    } else if (e.key === 'ArrowUp') {
      if (e.target.tagName !== 'SELECT' || e.altKey) {
        e.preventDefault();
        const prevIdx = (currentIndex - 1 + fieldOrder.length) % fieldOrder.length;
        fieldOrder[prevIdx].current?.focus();
        if (fieldOrder[prevIdx].current?.tagName === 'INPUT') {
          fieldOrder[prevIdx].current?.select();
        }
      }
    }
  };

  return (
    <div className="h-screen max-h-screen w-screen overflow-hidden flex flex-col lg:flex-row bg-[#f1f5f9] text-slate-800 antialiased select-none relative">
      {/* High-Contrast Floating Toast */}
      {toast && (
        <div
          role="alert"
          className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2.5 px-4 py-2.5 rounded-xl shadow-2xl border text-xs font-semibold transition-all duration-300 animate-in fade-in slide-in-from-top-4 ${
            toast.type === 'error'
              ? 'bg-rose-950/95 text-rose-100 border-rose-700 shadow-rose-950/40'
              : 'bg-emerald-950/95 text-emerald-100 border-emerald-700 shadow-emerald-950/40'
          }`}
        >
          {toast.type === 'error' ? (
            <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          )}
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="ml-2 text-white/70 hover:text-white p-0.5 rounded focus:outline-none"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Left Pane (~58%): Luxury Hotel Branding & Glassmorphic Pillars */}
      <AuthHeroPane />

      {/* Right Pane (~42%): Royal Hotel Workstation Access Console (STRICTLY NO SCROLLBAR) */}
      <div className="flex-1 lg:w-[44%] xl:w-[42%] h-full flex flex-col justify-between p-4 sm:p-5 xl:p-6 overflow-hidden bg-gradient-to-b from-[#f8fafc] via-[#f1f5f9] to-[#e2e8f0]">
        {/* Top Workstation Status Bar */}
        <div className="flex items-center justify-between w-full max-w-[440px] mx-auto flex-shrink-0">
          {/* Workstation & Shift Status Badge */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-blue-50/90 border border-blue-200/80 text-[10px] font-bold text-blue-900 shadow-2xs">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>TERMINAL: FD-01</span>
              <span className="text-blue-300">|</span>
              <span className="text-slate-500 font-normal">SHIFT: MORNING</span>
            </div>

            {/* Language Selector Dropdown */}
            <div className="w-28">
              <MoliaanSelect
                value={language}
                onChange={(val) => setLanguage(val)}
                options={['English', 'हिन्दी', 'Español', 'Français']}
                icon={Globe}
                size="sm"
              />
            </div>
          </div>

          {/* Quick Onboarding Link */}
          <Link
            to="/signup"
            className="text-[11px] font-semibold text-blue-700 hover:text-blue-800 hover:underline flex items-center gap-1 transition-colors"
          >
            <span>Register Property</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {/* Elevated Royal Login Card (Fits seamlessly within viewport) */}
        <div className="w-full max-w-[440px] mx-auto my-auto flex-shrink-0">
          <div className="bg-white border border-slate-200/90 rounded-2xl shadow-xl hover:shadow-2xl transition-shadow relative overflow-hidden px-5 py-4 sm:px-6 sm:py-5">
            {/* Top Royal Accent Ribbon */}
            <div className="h-1.5 w-full bg-gradient-to-r from-blue-700 via-sky-400 to-amber-400 absolute top-0 left-0 right-0" />

            {/* Compact Royal Header */}
            <div className="text-center mb-3.5 pt-0.5">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-blue-50 to-amber-50 border border-amber-200/80 text-amber-800 text-[9px] font-bold uppercase tracking-wider mb-1 shadow-2xs">
                <Crown className="w-3 h-3 text-amber-600" />
                <span>★★★★★ 5-STAR PROPERTY DESK</span>
              </div>

              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight leading-tight">
                Front Desk Operations Portal
              </h2>
              <p className="text-[11px] text-slate-500 font-normal">
                Moliaan ERP Suite • ABC Grand Palace &amp; Suites
              </p>
            </div>

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="space-y-2.5">
              {/* Field 1: Property / Hotel Selector */}
              <div>
                <div className="flex items-center justify-between mb-0.5">
                  <label className="block text-[11px] font-semibold text-slate-700">
                    Property / Hotel
                  </label>
                  <span className="text-[9px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200">
                    Active Lease
                  </span>
                </div>
                <MoliaanSelect
                  ref={propertyRef}
                  value={property}
                  onChange={(val) => setProperty(val)}
                  options={[
                    'ABC Grand Luxury Hotel & Suites (60 Keys) — Chhindwara',
                    'The Oberoi Heritage Palace (120 Keys) — Bhopal',
                    'Royal Orchid Resort & Spa (85 Keys) — Indore',
                    'The Imperial Palace & Convention (150 Keys) — Jabalpur',
                  ]}
                  icon={Hotel}
                  size="md"
                />
              </div>

              {/* Field 2: Username / Mobile */}
              <div>
                <div className="flex items-center justify-between mb-0.5">
                  <label className="block text-[11px] font-semibold text-slate-700">
                    Staff User ID / Mobile
                  </label>
                  <span className="text-[10px] text-slate-500 font-medium">
                    Role: <span className="font-semibold text-blue-600">Front Office Manager</span>
                  </span>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-400">
                    <User className="w-3.5 h-3.5" />
                  </div>
                  <input
                    ref={usernameRef}
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    onKeyDown={(e) => handleKeyDown(e, 1)}
                    placeholder="e.g. rahul01 or 98260XXXXX"
                    autoComplete="username"
                    required
                    className="w-full pl-8 pr-7 py-2 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-800 placeholder-slate-400 shadow-2xs hover:border-slate-400 focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 focus:border-blue-500 outline-none transition-all"
                  />
                  <div className="absolute inset-y-0 right-0 pr-2 flex items-center pointer-events-none">
                    <BadgeCheck className="w-3.5 h-3.5 text-emerald-600" />
                  </div>
                </div>
              </div>

              {/* Field 3: Password / Security PIN with Eye Toggle */}
              <div>
                <div className="flex items-center justify-between mb-0.5">
                  <label className="block text-[11px] font-semibold text-slate-700">
                    Workstation PIN / Password
                  </label>
                  <Link
                    to="/forgot-password"
                    className="text-[10px] font-semibold text-blue-600 hover:text-blue-700 hover:underline transition-colors"
                  >
                    Forgot Password?
                  </Link>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-400">
                    <KeyRound className="w-3.5 h-3.5" />
                  </div>
                  <input
                    ref={passwordRef}
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onKeyDown={(e) => handleKeyDown(e, 2)}
                    placeholder="Enter workstation password"
                    autoComplete="current-password"
                    required
                    className="w-full pl-8 pr-9 py-2 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-800 placeholder-slate-400 shadow-2xs hover:border-slate-400 focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 focus:border-blue-500 outline-none transition-all font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    tabIndex={-1}
                    className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-slate-400 hover:text-slate-600 focus:outline-none"
                    title={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <EyeOff className="w-3.5 h-3.5" />
                    ) : (
                      <Eye className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Remember Workstation Checkbox */}
              <div className="pt-0.5 flex items-center justify-between">
                <label className="flex items-center gap-1.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-3 h-3 rounded text-blue-600 border-slate-300 focus:ring-blue-500 cursor-pointer"
                  />
                  <span className="text-[11px] text-slate-600 font-medium">
                    Remember this terminal workstation
                  </span>
                </label>

                <span className="text-[10px] text-amber-700 font-semibold bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                  Drawer #402 Active
                </span>
              </div>

              {/* Primary Action Button: Authenticate & Enter Desk */}
              <div className="pt-1">
                <button
                  ref={submitBtnRef}
                  type="submit"
                  disabled={isLoading}
                  onKeyDown={(e) => handleKeyDown(e, 3)}
                  className="w-full bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-700 hover:from-blue-800 hover:to-indigo-800 active:scale-[0.99] text-white font-bold py-2.5 px-4 rounded-xl shadow-md hover:shadow-lg shadow-blue-600/25 flex items-center justify-center gap-2 text-xs sm:text-sm transition-all focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 focus:outline-none cursor-pointer disabled:opacity-70 group"
                >
                  {isLoading ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>AUTHENTICATE &amp; ENTER DESK</span>
                      <span className="bg-blue-800/80 border border-blue-400/30 text-[9px] font-mono font-bold px-1.5 py-0.2 rounded text-blue-100 group-hover:border-blue-300 transition-colors">
                        ↵ Enter
                      </span>
                    </>
                  )}
                </button>
              </div>

              {/* Centered OR Divider */}
              <div className="relative flex items-center justify-center my-1.5">
                <div className="border-t border-slate-200 w-full" />
                <span className="bg-white px-2.5 text-[9px] font-bold text-slate-400 tracking-wider uppercase absolute">
                  FAST ACCESS
                </span>
              </div>

              {/* Secondary Action: Login with QR Code & NFC Badge */}
              <div>
                <button
                  ref={qrBtnRef}
                  type="button"
                  onClick={() => setShowQrModal(true)}
                  className="w-full bg-white hover:bg-slate-50 border border-slate-300 active:bg-slate-100 text-slate-700 font-semibold py-2 px-3 rounded-lg flex items-center justify-center gap-2 text-[11px] transition-all shadow-2xs focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 focus:border-blue-500 focus:outline-none cursor-pointer"
                >
                  <QrCode className="w-3.5 h-3.5 text-blue-600" />
                  <span>Scan Staff RFID / Mobile Keycard</span>
                </button>
              </div>
            </form>

            {/* Card Footer: Real-Time Hotel Operations Strip */}
            <div className="mt-3.5 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[10px]">
              <div className="flex items-center gap-1.5 text-emerald-700 font-bold">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                <span>System Online</span>
              </div>

              <div className="flex items-center gap-1 text-slate-500 font-medium">
                <span>Occupancy:</span>
                <span className="font-bold text-blue-700">70% (42/60)</span>
              </div>

              <span className="text-slate-400 font-mono text-[9px]">
                Version 1.0.0 Pro
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Enterprise Footer Ribbon */}
        <div className="w-full max-w-[440px] mx-auto pt-1 pb-0.5 border-t border-slate-200/80 flex items-center justify-between gap-2 text-[10px] text-slate-500 flex-shrink-0">
          <div className="text-left">
            <span className="font-semibold text-slate-700">
              Moliaan Techno Services
            </span>
            <span className="text-[9px] text-slate-400 ml-1">
              • Software | Training | Digital
            </span>
          </div>

          <div className="flex items-center gap-2 text-right">
            <a
              href="tel:+917024399599"
              className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-700 font-semibold"
            >
              <Headphones className="w-3 h-3 text-blue-600" />
              <span>+91 70243 99599</span>
            </a>
          </div>
        </div>
      </div>

      {/* Interactive QR Code & NFC Staff RFID Modal */}
      {showQrModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200/90 max-w-sm w-full p-5 text-center relative animate-in zoom-in-95 duration-200">
            <button
              type="button"
              onClick={() => {
                setShowQrModal(false);
                qrBtnRef.current?.focus();
              }}
              className="absolute top-3.5 right-3.5 text-slate-400 hover:text-slate-700 p-1 rounded-lg focus:outline-none"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-50 to-amber-50 border border-amber-200/70 flex items-center justify-center mx-auto mb-2 text-blue-600">
              <QrCode className="w-5 h-5 text-blue-700" />
            </div>

            <h3 className="text-base font-bold text-slate-900">
              Staff RFID / Mobile Key Auth
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5 mb-3">
              Hold your Moliaan Staff RFID Badge or scan with Mobile App
            </p>

            {/* Stylized QR Code Box */}
            <div className="w-40 h-40 mx-auto p-2 bg-white border-2 border-dashed border-blue-400/50 rounded-xl shadow-inner flex flex-col items-center justify-center relative">
              <div className="w-36 h-36 bg-slate-950 rounded-lg p-2 flex items-center justify-center">
                <div className="w-full h-full bg-white rounded flex items-center justify-center p-1.5 relative">
                  <div className="w-full h-full grid grid-cols-6 grid-rows-6 gap-1">
                    {Array.from({ length: 36 }).map((_, i) => (
                      <div
                        key={i}
                        className={`rounded-xs ${
                          (i % 2 === 0 && i % 3 !== 0) || i === 0 || i === 5 || i === 30 || i === 35
                            ? 'bg-slate-900'
                            : i % 5 === 0
                            ? 'bg-blue-600'
                            : 'bg-transparent'
                        }`}
                      />
                    ))}
                  </div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-7 h-7 rounded-full bg-white p-0.5 shadow-md border border-slate-200">
                      <img src="/logo.png" alt="Moliaan" className="w-full h-full object-contain" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-slate-600 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>NFC Reader &amp; Optical Scanner Active</span>
            </div>

            <button
              type="button"
              onClick={() => {
                setShowQrModal(false);
                qrBtnRef.current?.focus();
              }}
              className="mt-4 w-full py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-colors"
            >
              Cancel (Esc)
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default LoginPage;
