import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../Context/AuthProvider';
import AuthHeroPane from './AuthHeroPane';
import MoliaanSelect from '../Common/MoliaanSelect';
import {
  Building2,
  Bed,
  MapPin,
  User,
  Phone,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Globe,
  Headphones,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  X,
  CheckCircle2,
  Crown,
  Hotel
} from 'lucide-react';

export const SignupPage = () => {
  const navigate = useNavigate();
  const { login, setUser } = useAuth();

  // Form State
  const [propertyName, setPropertyName] = useState('Grand Palace Resort & Spa');
  const [propertyType, setPropertyType] = useState('Luxury Hotel');
  const [location, setLocation] = useState('Chhindwara, Madhya Pradesh');
  const [gmName, setGmName] = useState('Vikramaditya Rathore');
  const [mobile, setMobile] = useState('+91 98260 45678');
  const [email, setEmail] = useState('gm@grandpalace.com');
  const [password, setPassword] = useState('GrandPalace@2026');
  const [showPassword, setShowPassword] = useState(false);
  const [language, setLanguage] = useState('English');
  const [toast, setToast] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // Focus Refs for Keyboard Navigation
  const propNameRef = useRef(null);
  const propTypeRef = useRef(null);
  const locationRef = useRef(null);
  const gmNameRef = useRef(null);
  const mobileRef = useRef(null);
  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const submitBtnRef = useRef(null);

  // Ordered list of field refs
  const fieldOrder = [
    propNameRef,
    propTypeRef,
    locationRef,
    gmNameRef,
    mobileRef,
    emailRef,
    passwordRef,
    submitBtnRef,
  ];

  // 1. Auto-focus first input on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      if (propNameRef.current) {
        propNameRef.current.focus();
        propNameRef.current.select();
      }
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  // Toast Auto-Dismiss
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      setToast(null);
    }, 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  // Real-Time Password Strength Calculation
  const passwordStrength = useMemo(() => {
    if (!password) return { level: 0, text: '', color: 'bg-slate-200' };
    let score = 0;
    if (password.length >= 6) score += 1;
    if (password.length >= 8 && /[A-Z]/.test(password)) score += 1;
    if (password.length >= 8 && /[0-9!@#$%^&*]/.test(password)) score += 1;

    if (score === 1) return { level: 1, text: 'Weak', color: 'bg-rose-500', textColor: 'text-rose-600' };
    if (score === 2) return { level: 2, text: 'Medium', color: 'bg-amber-500', textColor: 'text-amber-600' };
    return { level: 3, text: 'Strong', color: 'bg-emerald-500', textColor: 'text-emerald-600' };
  }, [password]);

  // Keyboard navigation between fields
  const handleKeyDown = (e, currentIndex) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (currentIndex < fieldOrder.length - 1) {
        const nextField = fieldOrder[currentIndex + 1];
        nextField.current?.focus();
        if (nextField.current?.tagName === 'INPUT') {
          nextField.current?.select();
        }
      } else {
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

  // Form Submission
  const handleSubmit = (e) => {
    if (e && e.preventDefault) e.preventDefault();

    if (!propertyName.trim() || !gmName.trim() || !email.trim() || !password.trim()) {
      setToast({
        type: 'error',
        message: 'Onboarding Incomplete: Please fill in all required property specifications.',
      });
      return;
    }

    setIsLoading(true);

    if (setUser) {
      setUser((prev) => ({
        ...prev,
        name: gmName,
        hotel: propertyName,
        location: location,
        email: email,
      }));
    }

    login(email, password);

    setToast({
      type: 'success',
      message: 'Property Workspace Provisioned! Initializing 5-Star Hotel Configuration...',
    });

    setTimeout(() => {
      setIsLoading(false);
      navigate('/dashboard');
    }, 450);
  };

  return (
    <div className="h-screen max-h-screen w-screen overflow-hidden flex flex-col lg:flex-row bg-[#f1f5f9] text-slate-800 antialiased select-none relative">
      {/* Toast Notification */}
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

      {/* Right Pane (~42%): Executive Property Registration (STRICTLY NO SCROLLBAR) */}
      <div className="flex-1 lg:w-[44%] xl:w-[42%] h-full flex flex-col justify-between p-4 sm:p-5 xl:p-6 overflow-hidden bg-gradient-to-b from-[#f8fafc] via-[#f1f5f9] to-[#e2e8f0]">
        {/* Top Utility Header */}
        <div className="flex items-center justify-between w-full max-w-[440px] mx-auto flex-shrink-0">
          <div className="w-28">
            <MoliaanSelect
              value={language}
              onChange={(val) => setLanguage(val)}
              options={['English', 'हिन्दी', 'Español', 'Français']}
              icon={Globe}
              size="sm"
            />
          </div>

          <Link
            to="/login"
            className="text-[11px] font-semibold text-blue-700 hover:text-blue-800 hover:underline flex items-center gap-1 transition-colors"
          >
            <span>Existing Property? Sign In</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {/* Elevated Onboarding Card */}
        <div className="w-full max-w-[440px] mx-auto my-auto flex-shrink-0">
          <div className="bg-white border border-slate-200/90 rounded-2xl shadow-xl hover:shadow-2xl transition-shadow relative overflow-hidden px-5 py-3.5 sm:px-6 sm:py-4">
            {/* Top Royal Accent Ribbon */}
            <div className="h-1.5 w-full bg-gradient-to-r from-blue-700 via-sky-400 to-amber-400 absolute top-0 left-0 right-0" />

            {/* Header */}
            <div className="text-center mb-2.5 pt-0.5">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-blue-50 to-amber-50 border border-amber-200/80 text-amber-800 text-[9px] font-bold uppercase tracking-wider mb-1 shadow-2xs">
                <Crown className="w-3 h-3 text-amber-600" />
                <span>★★★★★ 5-STAR PROPERTY ONBOARDING</span>
              </div>

              <h2 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight leading-tight">
                Register Your Property
              </h2>
              <p className="text-[11px] text-slate-500 font-normal">
                Deploy Moliaan Enterprise Suite for your hotel or resort
              </p>
            </div>

            {/* Registration Form */}
            <form onSubmit={handleSubmit} className="space-y-2">
              {/* Field 1: Property Name */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">
                  Property Name
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-blue-600">
                    <Hotel className="w-3.5 h-3.5" />
                  </div>
                  <input
                    ref={propNameRef}
                    type="text"
                    value={propertyName}
                    onChange={(e) => setPropertyName(e.target.value)}
                    onKeyDown={(e) => handleKeyDown(e, 0)}
                    placeholder="e.g. Grand Palace Resort & Spa"
                    required
                    className="w-full pl-8 pr-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-semibold text-slate-800 placeholder-slate-400 shadow-2xs hover:border-slate-400 focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 focus:border-blue-500 outline-none transition-all"
                  />
                </div>
              </div>

              {/* 2-Column Row: Property Type & City/State */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">
                    Property Type
                  </label>
                  <MoliaanSelect
                    ref={propTypeRef}
                    value={propertyType}
                    onChange={(val) => setPropertyType(val)}
                    options={['Luxury Hotel', 'Boutique Hotel', 'Resort & Spa', 'Heritage Palace']}
                    icon={Bed}
                    size="sm"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">
                    City &amp; State
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none text-slate-400">
                      <MapPin className="w-3 h-3" />
                    </div>
                    <input
                      ref={locationRef}
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      onKeyDown={(e) => handleKeyDown(e, 2)}
                      placeholder="Chhindwara, MP"
                      required
                      className="w-full pl-6 pr-2 py-1.5 bg-white border border-slate-300 rounded-lg text-[11px] font-medium text-slate-800 placeholder-slate-400 shadow-2xs hover:border-slate-400 focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 focus:border-blue-500 outline-none transition-all"
                    />
                  </div>
                </div>
              </div>

              {/* Field 3: General Manager Full Name */}
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">
                  General Manager / Owner Name
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-400">
                    <User className="w-3.5 h-3.5" />
                  </div>
                  <input
                    ref={gmNameRef}
                    type="text"
                    value={gmName}
                    onChange={(e) => setGmName(e.target.value)}
                    onKeyDown={(e) => handleKeyDown(e, 3)}
                    placeholder="e.g. Vikramaditya Rathore"
                    required
                    className="w-full pl-8 pr-2.5 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-800 placeholder-slate-400 shadow-2xs hover:border-slate-400 focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 focus:border-blue-500 outline-none transition-all"
                  />
                </div>
              </div>

              {/* 2-Column Row: Mobile & Work Email */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">
                    Official Mobile
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none text-slate-400">
                      <Phone className="w-3 h-3" />
                    </div>
                    <input
                      ref={mobileRef}
                      type="tel"
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      onKeyDown={(e) => handleKeyDown(e, 4)}
                      placeholder="+91 98260 XXXXX"
                      required
                      className="w-full pl-6 pr-2 py-1.5 bg-white border border-slate-300 rounded-lg text-[11px] font-medium text-slate-800 placeholder-slate-400 shadow-2xs hover:border-slate-400 focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 focus:border-blue-500 outline-none transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-0.5">
                    Work Email
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none text-slate-400">
                      <Mail className="w-3 h-3" />
                    </div>
                    <input
                      ref={emailRef}
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      onKeyDown={(e) => handleKeyDown(e, 5)}
                      placeholder="gm@hotel.com"
                      required
                      className="w-full pl-6 pr-2 py-1.5 bg-white border border-slate-300 rounded-lg text-[11px] font-medium text-slate-800 placeholder-slate-400 shadow-2xs hover:border-slate-400 focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 focus:border-blue-500 outline-none transition-all"
                    />
                  </div>
                </div>
              </div>

              {/* Field 5: Create Password with Strength Indicator */}
              <div>
                <div className="flex items-center justify-between mb-0.5">
                  <label className="block text-[11px] font-semibold text-slate-700">
                    Master Password
                  </label>
                  {password && (
                    <span className={`text-[9px] font-bold ${passwordStrength.textColor}`}>
                      {passwordStrength.text}
                    </span>
                  )}
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-3.5 h-3.5" />
                  </div>
                  <input
                    ref={passwordRef}
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onKeyDown={(e) => handleKeyDown(e, 6)}
                    placeholder="Create a strong password"
                    required
                    className="w-full pl-8 pr-8 py-1.5 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-800 placeholder-slate-400 shadow-2xs hover:border-slate-400 focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 focus:border-blue-500 outline-none transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    tabIndex={-1}
                    className="absolute inset-y-0 right-0 pr-2 flex items-center text-slate-400 hover:text-slate-600 focus:outline-none"
                  >
                    {showPassword ? (
                      <EyeOff className="w-3.5 h-3.5" />
                    ) : (
                      <Eye className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                {/* 3-Segment Password Strength Bar */}
                <div className="grid grid-cols-3 gap-1 mt-1">
                  <div
                    className={`h-0.5 rounded-full transition-all duration-300 ${
                      passwordStrength.level >= 1 ? passwordStrength.color : 'bg-slate-200'
                    }`}
                  />
                  <div
                    className={`h-0.5 rounded-full transition-all duration-300 ${
                      passwordStrength.level >= 2 ? passwordStrength.color : 'bg-slate-200'
                    }`}
                  />
                  <div
                    className={`h-0.5 rounded-full transition-all duration-300 ${
                      passwordStrength.level >= 3 ? passwordStrength.color : 'bg-slate-200'
                    }`}
                  />
                </div>
              </div>

              {/* Primary Action Button: Create Workspace */}
              <div className="pt-1">
                <button
                  ref={submitBtnRef}
                  type="submit"
                  disabled={isLoading}
                  onKeyDown={(e) => handleKeyDown(e, 7)}
                  className="w-full bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-700 hover:from-blue-800 hover:to-indigo-800 active:scale-[0.99] text-white font-bold py-2.5 px-4 rounded-xl shadow-md hover:shadow-lg shadow-blue-600/25 flex items-center justify-center gap-2 text-xs sm:text-sm transition-all focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 focus:outline-none cursor-pointer disabled:opacity-70 group"
                >
                  {isLoading ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>PROVISION 5-STAR ERP WORKSPACE</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </>
                  )}
                </button>
              </div>

              {/* Link back to Login */}
              <div className="text-center pt-0.5">
                <p className="text-[11px] text-slate-500">
                  Already have an account?{' '}
                  <Link
                    to="/login"
                    className="text-blue-700 hover:text-blue-800 font-bold hover:underline"
                  >
                    Authenticate here
                  </Link>
                </p>
              </div>
            </form>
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
    </div>
  );
};

export default SignupPage;
