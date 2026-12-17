import React from 'react';
import {
  Bed,
  Utensils,
  Box,
  Users,
  BarChart3,
  Settings,
  Cloud,
  ShieldCheck,
  Sparkles,
  Crown,
  Hotel
} from 'lucide-react';

export const AuthHeroPane = () => {
  const featurePillars = [
    { icon: Bed, label: 'Front Desk & Rooms' },
    { icon: Utensils, label: 'Restaurant & POS' },
    { icon: Box, label: 'Inventory Control' },
    { icon: Users, label: 'Staff & Shift Logs' },
    { icon: BarChart3, label: 'Reports & RevPAR' },
    { icon: Settings, label: 'Keycard & Setup' },
    { icon: Cloud, label: 'Cloud Real-Time' },
    { icon: ShieldCheck, label: 'Bank-Grade Security' },
  ];

  return (
    <div className="hidden lg:flex lg:w-[56%] xl:w-[58%] h-full flex-col justify-between p-6 xl:p-10 relative overflow-hidden select-none bg-[#030712] text-white">
      {/* 5-Star Grand Luxury Palace Lobby Photography Background */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-transform duration-1000 scale-105 pointer-events-none"
        style={{
          backgroundImage: `url('https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1920&q=85')`,
        }}
      />

      {/* Royal Multi-Tone Imperial Dark Gradients & Ambient Champagne Glows */}
      <div className="absolute inset-0 bg-gradient-to-tr from-[#020617] via-[#091124]/94 to-[#0c1f4a]/88 pointer-events-none" />
      <div className="absolute inset-0 bg-radial from-transparent via-[#020617]/50 to-[#020617]/90 pointer-events-none" />
      <div className="absolute -top-24 -left-24 w-80 h-80 bg-blue-600/25 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 -right-20 w-72 h-72 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-20 right-10 w-80 h-80 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none" />

      {/* Content Container (Locked to 100% height, zero scrollbar) */}
      <div className="relative z-10 flex flex-col justify-between h-full">
        {/* Top Brand Header & Royal Crest */}
        <div className="flex flex-col">
          <div className="inline-flex items-center gap-2 mb-2">
            <span className="flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 text-[10px] font-bold tracking-widest uppercase shadow-sm shadow-amber-500/20">
              <Crown className="w-3 h-3 text-amber-400" />
              <span>★★★★★ 7-STAR HOSPITALITY SUITE</span>
            </span>
          </div>

          <div className="flex items-center gap-3 mb-1">
            {/* Logo Emblem with Gold & Royal Blue Bezel */}
            <div className="relative group flex-shrink-0">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-amber-400 via-sky-400 to-blue-600 rounded-xl blur-xs opacity-75" />
              <div className="relative w-12 h-12 rounded-xl bg-gradient-to-tr from-blue-700 via-sky-500 to-cyan-400 p-[2px] shadow-lg flex items-center justify-center">
                <div className="w-full h-full bg-white rounded-[10px] flex items-center justify-center overflow-hidden p-1">
                  <img
                    src="/icon.png"
                    alt="Pench Hotel & Restaurant ERP Logo"
                    className="w-full h-full object-contain"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl xl:text-2xl font-black tracking-wider text-white font-sans drop-shadow-md">
                  PENCH
                </span>
                <span className="text-[9px] font-bold uppercase tracking-wider bg-gradient-to-r from-blue-500/20 to-sky-500/20 text-sky-300 border border-sky-400/30 px-2 py-0.5 rounded-full">
                  HOTEL &amp; RESTAURANT ERP
                </span>
              </div>
              <div className="flex items-center gap-1 mt-0.5">
                <div className="h-0.5 w-20 bg-gradient-to-r from-blue-500 via-sky-400 to-amber-300 rounded-full" />
                <span className="w-1 h-1 rounded-full bg-amber-400" />
              </div>
            </div>
          </div>

          <p className="text-[10px] font-semibold text-slate-300 tracking-[0.25em] uppercase ml-0.5">
            SMART OPERATIONS • HAPPIER GUESTS
          </p>
        </div>

        {/* Hero Typography & Value Proposition */}
        <div className="my-auto py-2 xl:py-4">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-500/15 border border-sky-400/30 text-sky-200 text-[11px] font-medium mb-2 backdrop-blur-md">
            <Sparkles className="w-3 h-3 text-amber-300 animate-pulse" />
            <span>Next-Generation Hospitality Core</span>
          </div>

          <h1 className="text-2xl xl:text-[36px] font-extrabold leading-[1.12] tracking-tight">
            <span className="text-white block drop-shadow-sm">Complete Hotel</span>
            <span className="text-white block drop-shadow-sm">Management</span>
            <span className="text-[#38bdf8] block drop-shadow-[0_4px_24px_rgba(56,189,248,0.45)]">
              Made Simple
            </span>
          </h1>

          <p className="text-slate-300 text-xs font-normal mt-2 max-w-md leading-relaxed">
            Rooms | Restaurant | Inventory | Staff | Reports / All in One Powerful Solution
          </p>

          {/* Grand Hotel Trust & Operational Metrics Ribbon */}
          <div className="grid grid-cols-3 gap-2 py-2 px-3.5 mt-3.5 max-w-lg bg-[#081228]/80 backdrop-blur-md border border-white/10 rounded-xl shadow-md">
            <div className="flex flex-col border-r border-white/10 pr-2">
              <span className="text-amber-400 font-extrabold text-sm xl:text-base tracking-tight leading-tight">500+</span>
              <span className="text-[9px] text-slate-300 font-medium">Hotels &amp; Palaces</span>
            </div>
            <div className="flex flex-col border-r border-white/10 px-2">
              <span className="text-sky-400 font-extrabold text-sm xl:text-base tracking-tight leading-tight">18,500+</span>
              <span className="text-[9px] text-slate-300 font-medium">Rooms Managed</span>
            </div>
            <div className="flex flex-col pl-2">
              <span className="text-emerald-400 font-extrabold text-sm xl:text-base tracking-tight leading-tight">₹120 Cr+</span>
              <span className="text-[9px] text-slate-300 font-medium">Monthly Folios</span>
            </div>
          </div>

          {/* 4x2 Feature Pillar Badges (Glassmorphic dark rounded pills) */}
          <div className="grid grid-cols-4 gap-2 mt-3.5 max-w-lg">
            {featurePillars.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <div
                  key={idx}
                  className="bg-slate-900/70 backdrop-blur-md border border-white/10 rounded-lg p-2 flex flex-col items-center justify-center text-center transition-all duration-200 hover:bg-slate-900/90 hover:border-amber-400/40 hover:-translate-y-0.5 group shadow-sm shadow-black/25"
                >
                  <div className="w-6 h-6 rounded-md bg-sky-500/10 border border-sky-400/20 flex items-center justify-center mb-1 group-hover:border-amber-400/40 group-hover:bg-amber-500/10 transition-all">
                    <Icon className="w-3.5 h-3.5 text-sky-400 group-hover:text-amber-300 transition-colors" />
                  </div>
                  <span className="text-slate-200 group-hover:text-white text-[10px] font-medium leading-tight">
                    {feat.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Signature & Royal Seal */}
        <div className="pt-3 border-t border-white/10 flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-sm text-amber-200/90 italic font-serif tracking-wide select-none drop-shadow-sm">
              “Grow Your Hotel Business with Pench”
            </span>
            <svg
              className="w-44 h-2 text-amber-400/70 mt-0.5"
              viewBox="0 0 200 8"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M2 5C60 1 140 1 198 5"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <div className="flex items-center gap-1.5 text-slate-300 text-[10px] font-medium bg-slate-900/80 backdrop-blur-sm px-3 py-1 rounded-full border border-amber-400/20 shadow-xs">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <span className="font-semibold text-slate-200">
              Enterprise Cloud Engine
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthHeroPane;
