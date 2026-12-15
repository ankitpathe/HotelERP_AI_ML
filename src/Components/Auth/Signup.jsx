import React, { useState, useMemo } from 'react';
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
  Phone,
  Mail,
  MapPin,
  BedDouble,
  Sparkles
} from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../Context/AuthProvider';
import PenchSelect from '../Common/PenchSelect';

const PROPERTY_TYPE_OPTIONS = [
  { value: 'Luxury Hotel', label: 'Luxury Hotel & Suites' },
  { value: 'Resort & Spa', label: 'Resort & Spa' },
  { value: 'Business Hotel', label: 'Business Hotel' },
  { value: 'Heritage Haveli', label: 'Heritage Palace / Haveli' },
  { value: 'Boutique Suites', label: 'Boutique Hotel & Apartments' },
];

export default function Signup() {
  const navigate = useNavigate();
  const { signup } = useAuth();

  // Form State
  const [propertyName, setPropertyName] = useState('');
  const [propertyType, setPropertyType] = useState('Luxury Hotel');
  const [roomCount, setRoomCount] = useState(40);
  const [cityLocation, setCityLocation] = useState('');
  const [gmName, setGmName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(true);

  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Real-Time Password Strength Score
  const passwordStrength = useMemo(() => {
    if (!password) return { level: 0, text: '', color: 'bg-slate-200' };
    let score = 0;
    if (password.length >= 6) score += 1;
    if (password.length >= 8 && /[A-Z]/.test(password)) score += 1;
    if (password.length >= 8 && /[0-9!@#$%^&*]/.test(password)) score += 1;

    if (score === 1) return { level: 1, text: 'Weak', color: 'bg-rose-500', textClass: 'text-rose-600' };
    if (score === 2) return { level: 2, text: 'Medium', color: 'bg-amber-500', textClass: 'text-amber-600' };
    return { level: 3, text: 'Strong', color: 'bg-emerald-500', textClass: 'text-emerald-600' };
  }, [password]);

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!propertyName.trim() || !gmName.trim() || !email.trim() || !password.trim()) {
      setErrorMsg('Please fill in all mandatory property and manager details.');
      return;
    }

    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match. Please re-enter.');
      return;
    }

    if (!agreeTerms) {
      setErrorMsg('Please accept the system security and data policy to proceed.');
      return;
    }

    setIsLoading(true);
    const result = await signup({
      propertyName: propertyName.trim(),
      propertyType,
      roomCount: Number(roomCount) || 40,
      cityLocation: cityLocation.trim(),
      gmName: gmName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      password,
    });
    setIsLoading(false);

    if (result && result.success === false) {
      setErrorMsg(result.error || 'Could not provision property.');
      return;
    }

    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-slate-50 flex flex-col justify-between py-6 px-4 select-none">
      
      {/* Top Telemetry Header & Status */}
      <div className="w-full max-w-md mx-auto flex items-center justify-between text-xs text-slate-500 font-medium">
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <strong className="text-slate-800 font-bold">Cloud Provisioning Online</strong>
        </span>
        <span className="font-mono text-[10px] bg-slate-200/80 text-slate-700 px-2 py-0.5 rounded-md font-semibold">
          Secure TLS 1.3 • ISO 27001
        </span>
      </div>

      {/* Main Registration Card */}
      <div className="w-full max-w-md mx-auto my-auto bg-white border border-slate-200/90 rounded-3xl shadow-xl p-6 sm:p-8 space-y-5">
        
        {/* Brand Logo & Presentation */}
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-700 via-blue-600 to-indigo-600 shadow-md shadow-blue-500/20 flex items-center justify-center text-white font-black text-2xl tracking-wider border border-white/20">
            M
          </div>
          <div>
            <h1 className="text-lg font-black text-slate-900 tracking-tight">Register Property</h1>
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

        {/* Form Container */}
        <form onSubmit={handleSignupSubmit} className="space-y-3.5 text-left">
          
          {/* Section 1: Property Details */}
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
              1. Property Specifications
            </span>

            <div className="space-y-3">
              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">
                  Hotel / Resort Legal Name *
                </label>
                <div className="relative">
                  <Hotel className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    required
                    value={propertyName}
                    onChange={(e) => {
                      setErrorMsg('');
                      setPropertyName(e.target.value);
                    }}
                    placeholder="e.g. Royal Grand Palace & Spa"
                    className="w-full h-10 pl-9 pr-3 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-hidden focus:border-blue-500 font-medium text-slate-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">
                    Property Type
                  </label>
                  <PenchSelect
                    value={propertyType}
                    onChange={(val) => setPropertyType(val)}
                    options={PROPERTY_TYPE_OPTIONS}
                    size="md"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">
                    Room Inventory Keys
                  </label>
                  <div className="relative">
                    <BedDouble className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="number"
                      min={1}
                      max={5000}
                      value={roomCount}
                      onChange={(e) => setRoomCount(Number(e.target.value))}
                      className="w-full h-10 pl-9 pr-3 text-xs font-mono font-bold bg-slate-50 border border-slate-200 rounded-xl outline-hidden focus:border-blue-500 text-slate-800"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">
                  City / Location
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={cityLocation}
                    onChange={(e) => setCityLocation(e.target.value)}
                    placeholder="e.g. Chhindwara, Madhya Pradesh"
                    className="w-full h-10 pl-9 pr-3 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-hidden focus:border-blue-500 font-medium text-slate-800"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: General Manager / Owner Account */}
          <div className="pt-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
              2. General Manager / Owner Credentials
            </span>

            <div className="space-y-3">
              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">
                  Administrator Full Name *
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    required
                    value={gmName}
                    onChange={(e) => {
                      setErrorMsg('');
                      setGmName(e.target.value);
                    }}
                    placeholder="e.g. Vikramaditya Sharma"
                    className="w-full h-10 pl-9 pr-3 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-hidden focus:border-blue-500 font-medium text-slate-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">
                    Official Work Email *
                  </label>
                  <div className="relative">
                    <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => {
                        setErrorMsg('');
                        setEmail(e.target.value);
                      }}
                      placeholder="gm@hotel.com"
                      className="w-full h-10 pl-8 pr-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-hidden focus:border-blue-500 font-medium text-slate-800"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">
                    Mobile Phone *
                  </label>
                  <div className="relative">
                    <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98XXX XXXXX"
                      className="w-full h-10 pl-8 pr-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-hidden focus:border-blue-500 font-medium font-mono text-slate-800"
                    />
                  </div>
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-[11px] font-bold text-slate-700">Security Password *</label>
                  {password && (
                    <span className={`text-[10px] font-bold ${passwordStrength.textClass}`}>
                      {passwordStrength.text}
                    </span>
                  )}
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => {
                      setErrorMsg('');
                      setPassword(e.target.value);
                    }}
                    placeholder="Create secure password"
                    className="w-full h-10 pl-9 pr-9 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-hidden focus:border-blue-500 font-medium text-slate-800"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {/* Password strength bar */}
                {password && (
                  <div className="w-full h-1 bg-slate-100 rounded-full mt-1.5 overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${passwordStrength.color}`}
                      style={{ width: `${(passwordStrength.level / 3) * 100}%` }}
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">
                  Confirm Security Password *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => {
                      setErrorMsg('');
                      setConfirmPassword(e.target.value);
                    }}
                    placeholder="Confirm password"
                    className="w-full h-10 pl-9 pr-3 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-hidden focus:border-blue-500 font-medium text-slate-800"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Compliance & Policy Agreement */}
          <div className="flex items-start gap-2 pt-1">
            <input
              type="checkbox"
              id="agreeTerms"
              checked={agreeTerms}
              onChange={(e) => setAgreeTerms(e.target.checked)}
              className="w-4 h-4 mt-0.5 text-blue-600 rounded-sm cursor-pointer accent-blue-600 shrink-0"
            />
            <label htmlFor="agreeTerms" className="text-[11px] text-slate-600 font-medium leading-tight select-none cursor-pointer">
              I certify authorization to bind this property and agree to the Cloud PMS Data &amp; Security Policy.
            </label>
          </div>

          {/* Primary CTA Submit */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full h-12 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold text-xs rounded-2xl shadow-md flex items-center justify-center gap-2 active:scale-98 transition-all cursor-pointer disabled:opacity-60"
          >
            <span>{isLoading ? 'Provisioning Property Workspace...' : 'Initialize Hotel Workspace'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Footer Link to Existing Login */}
        <div className="pt-2 border-t border-slate-100 text-center">
          <p className="text-xs text-slate-500">
            Already have an active hotel workspace?{' '}
            <Link className="font-bold text-blue-600 hover:underline" to="/login">
              Open Terminal Login
            </Link>
          </p>
        </div>
      </div>

      {/* Bottom Secure Certification Footer */}
      <div className="w-full max-w-md mx-auto text-center space-y-1 text-[11px] text-slate-400">
        <p className="flex items-center justify-center gap-1 font-medium">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>Automated Tenant Partitioning • 256-Bit SSL • TLS 1.3 Certified</span>
        </p>
      </div>

    </div>
  );
}
