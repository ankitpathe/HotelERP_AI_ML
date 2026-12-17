import React, { useState } from 'react';
import {
  Building2,
  Lock,
  User,
  Key,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Hotel,
  Delete,
  RotateCcw,
  Sparkles,
  Smartphone
} from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../Context/AuthProvider';
import PenchSelect from '../Common/PenchSelect';

const BRANCH_OPTIONS = [
  { value: 'HOTEL-ABC', label: 'ABC Grand Luxury Hotel & Suites (Chhindwara)' },
  { value: 'HOTEL-ROYAL', label: 'Royal Orchid Resort & Spa (Pachmarhi)' },
  { value: 'HOTEL-PALACE', label: 'Heritage Palace & Suites (Udaipur)' },
];

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [loginMethod, setLoginMethod] = useState('PIN'); // 'PIN' | 'PASSWORD'
  const [showPassword, setShowPassword] = useState(false);
  const [showTouchPad, setShowTouchPad] = useState(true);

  // Form State
  const [propertyCode, setPropertyCode] = useState('HOTEL-ABC');
  const [staffPin, setStaffPin] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffPassword, setStaffPassword] = useState('');
  const [rememberShift, setRememberShift] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleNumpadClick = (val) => {
    setErrorMsg('');
    if (staffPin.length < 4) {
      setStaffPin((prev) => prev + val);
    }
  };

  const handleNumpadClear = () => {
    setErrorMsg('');
    setStaffPin('');
  };

  const handleNumpadBackspace = () => {
    setErrorMsg('');
    setStaffPin((prev) => prev.slice(0, -1));
  };

  const handleLoginSubmit = async (e) => {
    if (e) e.preventDefault();
    setErrorMsg('');

    if (loginMethod === 'PIN') {
      if (staffPin.length !== 4) {
        setErrorMsg('Please enter a valid 4-digit staff terminal PIN');
        return;
      }
      setIsLoading(true);
      const result = await login({ propertyCode, method: 'PIN', pin: staffPin });
      setIsLoading(false);
      if (result && result.success === false) {
        setErrorMsg(result.error || 'Invalid terminal PIN');
        return;
      }
      navigate(result?.user?.role === 'STAFF' ? '/front-desk' : '/dashboard');
      return;
    }

    if (!staffEmail.trim() || !staffPassword.trim()) {
      setErrorMsg('Please enter both staff email/username and security password');
      return;
    }

    setIsLoading(true);
    const result = await login({
      propertyCode,
      method: 'PASSWORD',
      email: staffEmail.trim(),
      password: staffPassword,
    });
    setIsLoading(false);
    if (result && result.success === false) {
      setErrorMsg(result.error || 'Invalid email or password');
      return;
    }
    navigate(result?.user?.role === 'STAFF' ? '/front-desk' : '/dashboard');
  };

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-slate-50 flex flex-col justify-between py-6 px-4 select-none">
      
      {/* Top Telemetry Header & Status */}
      <div className="w-full max-w-md mx-auto flex items-center justify-between text-xs text-slate-500 font-medium">
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <strong className="text-slate-800 font-bold">Cloud Terminal Online</strong>
        </span>
        <span className="font-mono text-[10px] bg-slate-200/80 text-slate-700 px-2 py-0.5 rounded-md font-semibold">
          Terminal ID: FD-TERM-01 • TLS 1.3
        </span>
      </div>

      {/* Main Login Card */}
      <div className="w-full max-w-md mx-auto my-auto bg-white border border-slate-200/90 rounded-3xl shadow-xl p-6 sm:p-8 space-y-5">
        
        {/* Brand Logo & Executive Monogram */}
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="w-20 h-16 rounded-2xl bg-white border border-slate-200/80 shadow-sm flex items-center justify-center p-1.5 overflow-hidden">
            <img
              src="/logo.png"
              alt="Pench Hotel & Restaurant ERP"
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <h1 className="text-lg font-black text-slate-900 tracking-tight">Pench ERP</h1>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              Pench Enterprise PMS • Hotel Operations Suite
            </p>
          </div>
        </div>

        {/* Error Alert Message */}
        {errorMsg && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-semibold flex items-center gap-2 animate-in fade-in">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0" />
            <span className="flex-1">{errorMsg}</span>
          </div>
        )}

        {/* Method Switcher: Quick Staff PIN vs Manager Account */}
        <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-2xl border border-slate-200 text-xs font-bold">
          <button
            type="button"
            onClick={() => {
              setLoginMethod('PIN');
              setErrorMsg('');
            }}
            className={`py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              loginMethod === 'PIN' ? 'bg-white text-blue-700 shadow-2xs font-extrabold' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Key className="w-3.5 h-3.5" />
            <span>Terminal Quick PIN</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setLoginMethod('PASSWORD');
              setErrorMsg('');
            }}
            className={`py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              loginMethod === 'PASSWORD' ? 'bg-white text-blue-700 shadow-2xs font-extrabold' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Staff ID &amp; Password</span>
          </button>
        </div>

        {/* Form Container */}
        <form onSubmit={handleLoginSubmit} className="space-y-4 text-left">
          
          {/* Hotel Branch / Property Selection (Zero Native Selects) */}
          <div>
            <label className="text-[11px] font-bold text-slate-700 block mb-1">
              Hotel Branch / Property Code
            </label>
            <PenchSelect
              value={propertyCode}
              onChange={(val) => setPropertyCode(val)}
              options={BRANCH_OPTIONS}
              size="md"
            />
          </div>

          {/* Quick 4-Digit Staff PIN Mode */}
          {loginMethod === 'PIN' ? (
            <div className="space-y-3">
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-[11px] font-bold text-slate-700">4-Digit Shift Operator PIN</label>
                  <button
                    type="button"
                    onClick={() => setShowTouchPad(!showTouchPad)}
                    className="text-[10px] text-blue-600 font-semibold hover:underline cursor-pointer"
                  >
                    {showTouchPad ? 'Hide Keypad' : 'Show Touch Numpad'}
                  </button>
                </div>
                <input
                  type="password"
                  maxLength={4}
                  value={staffPin}
                  onChange={(e) => {
                    setErrorMsg('');
                    setStaffPin(e.target.value.replace(/\D/g, '').slice(0, 4));
                  }}
                  placeholder="••••"
                  className="w-full h-12 text-center text-2xl tracking-[0.75em] font-mono font-black bg-slate-50 border border-slate-200 rounded-xl outline-hidden focus:border-blue-500 text-slate-900"
                  required
                />
                <p className="text-[10px] text-slate-400 mt-1 text-center font-medium">
                  Enter your issued 4-digit receptionist, POS cashier, or housekeeping PIN
                </p>
              </div>

              {/* Flutter-Ready Touch Numpad */}
              {showTouchPad && (
                <div className="p-2 bg-slate-50 border border-slate-200 rounded-2xl">
                  <div className="grid grid-cols-3 gap-1.5">
                    {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
                      <button
                        key={digit}
                        type="button"
                        onClick={() => handleNumpadClick(digit)}
                        className="h-10 bg-white hover:bg-slate-100 active:bg-blue-50 active:text-blue-600 rounded-xl border border-slate-200/80 font-mono font-bold text-sm text-slate-800 shadow-2xs active:scale-95 transition-all cursor-pointer flex items-center justify-center"
                      >
                        {digit}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={handleNumpadClear}
                      className="h-10 bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-600 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center"
                      title="Clear All"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNumpadClick('0')}
                      className="h-10 bg-white hover:bg-slate-100 active:bg-blue-50 active:text-blue-600 rounded-xl border border-slate-200/80 font-mono font-bold text-sm text-slate-800 shadow-2xs active:scale-95 transition-all cursor-pointer flex items-center justify-center"
                    >
                      0
                    </button>
                    <button
                      type="button"
                      onClick={handleNumpadBackspace}
                      className="h-10 bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-600 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center"
                      title="Backspace"
                    >
                      <Delete className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Manager Email & Password Mode */
            <>
              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">
                  Staff Email or Username
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={staffEmail}
                    onChange={(e) => {
                      setErrorMsg('');
                      setStaffEmail(e.target.value);
                    }}
                    placeholder="manager@hotel.com"
                    className="w-full h-11 pl-9 pr-3 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-hidden focus:border-blue-500 font-medium text-slate-800"
                    required
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-[11px] font-bold text-slate-700">Security Password</label>
                  <Link to="/forgot-password" className="text-[10px] text-blue-600 font-semibold hover:underline">
                    Reset?
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={staffPassword}
                    onChange={(e) => {
                      setErrorMsg('');
                      setStaffPassword(e.target.value);
                    }}
                    placeholder="Enter security password"
                    className="w-full h-11 pl-9 pr-9 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-hidden focus:border-blue-500 font-medium text-slate-800"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </>
          )}

          {/* Remember Shift Checkbox */}
          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="rememberShift"
              checked={rememberShift}
              onChange={(e) => setRememberShift(e.target.checked)}
              className="w-4 h-4 text-blue-600 rounded-sm cursor-pointer accent-blue-600"
            />
            <label htmlFor="rememberShift" className="text-xs text-slate-600 font-medium select-none cursor-pointer">
              Keep terminal logged-in for this 8-hour shift
            </label>
          </div>

          {/* Primary CTA Submit */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full h-12 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold text-xs rounded-2xl shadow-md flex items-center justify-center gap-2 active:scale-98 transition-all cursor-pointer disabled:opacity-60"
          >
            <span>{isLoading ? 'Verifying Terminal...' : 'Open Shift Terminal'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Footer Link to New Property Signup */}
        <div className="pt-2 border-t border-slate-100 text-center">
          <p className="text-xs text-slate-500">
            New hotel or branch?{' '}
            <Link className="font-bold text-blue-600 hover:underline" to="/signup">
              Register Property
            </Link>
          </p>
        </div>
      </div>

      {/* Bottom Secure Certification Footer */}
      <div className="w-full max-w-md mx-auto text-center space-y-1 text-[11px] text-slate-400">
        <p className="flex items-center justify-center gap-1 font-medium">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>End-to-End Encrypted Terminal • 256-Bit SSL • ISO 27001</span>
        </p>
      </div>

    </div>
  );
}
