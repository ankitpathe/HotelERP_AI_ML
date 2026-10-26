import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldAlert,
  Server,
  Database,
  Building,
  Key,
  Lock,
  Cpu,
  Activity,
  Terminal,
  RefreshCw,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  Globe,
  Radio,
} from 'lucide-react';

export const SuperAdminPlaceholder = () => {
  const navigate = useNavigate();
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [backupRunning, setBackupRunning] = useState(false);
  const [lastBackup, setLastBackup] = useState('2026-10-24 14:32 UTC');

  const handleBackup = () => {
    setBackupRunning(true);
    setTimeout(() => {
      setBackupRunning(false);
      setLastBackup(new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC');
    }, 1200);
  };

  const tenants = [
    { id: 'TNT-1001', name: 'ABC Grand Hotel', city: 'Chhindwara, MP', rooms: 42, staff: 28, plan: 'Enterprise PRO', status: 'HEALTHY' },
    { id: 'TNT-1002', name: 'Royal Orchid Suites', city: 'Bhopal, MP', rooms: 68, staff: 45, plan: 'Enterprise PRO', status: 'HEALTHY' },
    { id: 'TNT-1003', name: 'The Heritage Palace Resort', city: 'Udaipur, RJ', rooms: 110, staff: 82, plan: 'Enterprise PRO', status: 'PROVISIONING' },
    { id: 'TNT-1004', name: 'Green Palms Executive Inn', city: 'Nagpur, MH', rooms: 35, staff: 19, plan: 'Standard ERP', status: 'HEALTHY' },
  ];

  return (
    <div className="h-[calc(100vh-4rem)] overflow-hidden flex flex-col justify-between bg-slate-950 text-slate-100 p-5">
      {/* Top Console Ribbon */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-800 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-black tracking-tight text-white uppercase font-mono">
                Moliaan Central Platform Ops Console
              </h1>
              <span className="bg-rose-500/20 text-rose-300 border border-rose-500/30 text-[10px] font-mono px-2 py-0.5 rounded font-bold">
                TIER-4 RESTRICTED
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5 font-mono">
              Cluster: <span className="text-slate-200">AP-SOUTH-CENTRAL-01</span> &bull; Isolation: <span className="text-emerald-400 font-semibold">Strict Multi-Tenant</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono">
            <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
            <span className="text-slate-300">OPS GATEWAY ACTIVE</span>
          </div>
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Merchant PMS</span>
          </button>
        </div>
      </div>

      {/* Main 3-Column Command Grid */}
      <div className="grid grid-cols-12 gap-4 flex-1 py-4 min-h-0 overflow-hidden">
        {/* Left Column: Platform Metrics & Infrastructure */}
        <div className="col-span-3 flex flex-col gap-3 min-h-0 overflow-hidden">
          <div className="bg-slate-900/80 border border-slate-800/80 rounded-xl p-4 flex-1 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono">
                  Core Infrastructure
                </span>
                <Cpu className="w-4 h-4 text-blue-400" />
              </div>
              <div className="space-y-3">
                <div className="bg-slate-950/70 p-2.5 rounded-lg border border-slate-800/50">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">API Gateway</span>
                    <span className="text-emerald-400 font-mono font-bold">99.98%</span>
                  </div>
                  <div className="w-full bg-slate-800 h-1.5 rounded-full mt-1.5 overflow-hidden">
                    <div className="bg-emerald-500 h-full rounded-full w-[99.9%]" />
                  </div>
                </div>

                <div className="bg-slate-950/70 p-2.5 rounded-lg border border-slate-800/50">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">PostgreSQL Pool</span>
                    <span className="text-blue-400 font-mono font-bold">42 / 200 conns</span>
                  </div>
                  <div className="w-full bg-slate-800 h-1.5 rounded-full mt-1.5 overflow-hidden">
                    <div className="bg-blue-500 h-full rounded-full w-[21%]" />
                  </div>
                </div>

                <div className="bg-slate-950/70 p-2.5 rounded-lg border border-slate-800/50">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">Redis In-Memory Bus</span>
                    <span className="text-emerald-400 font-mono font-bold">0.4ms lat</span>
                  </div>
                  <div className="w-full bg-slate-800 h-1.5 rounded-full mt-1.5 overflow-hidden">
                    <div className="bg-emerald-500 h-full rounded-full w-[96%]" />
                  </div>
                </div>
              </div>
            </div>

            <div className="p-3 bg-slate-950/80 rounded-lg border border-slate-800 text-[11px] space-y-1 font-mono text-slate-400">
              <div className="flex justify-between">
                <span>TLS/SSL Cert:</span>
                <span className="text-slate-200">Wildcard (*.moliaan.com)</span>
              </div>
              <div className="flex justify-between">
                <span>Valid Days Left:</span>
                <span className="text-emerald-400 font-bold">289 Days</span>
              </div>
            </div>
          </div>
        </div>

        {/* Center Column: Multi-Tenant Merchant Registry */}
        <div className="col-span-6 bg-slate-900/80 border border-slate-800/80 rounded-xl p-4 flex flex-col min-h-0 overflow-hidden">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800 flex-shrink-0">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-300 font-mono">
                Multi-Tenant Hotel Merchants ({tenants.length})
              </h2>
              <p className="text-[11px] text-slate-500">Live managed PMS instances across regional nodes</p>
            </div>
            <Globe className="w-4 h-4 text-purple-400" />
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-800/60 my-2 pr-1">
            {tenants.map((t) => (
              <div key={t.id} className="py-2.5 flex items-center justify-between hover:bg-slate-800/30 px-2 rounded-lg transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center font-mono font-bold text-xs text-blue-400">
                    <Building className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-white">{t.name}</span>
                      <span className="text-[9px] font-mono text-slate-400 bg-slate-800 px-1.5 py-0.2 rounded">
                        {t.id}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      {t.city} &bull; {t.rooms} Rooms &bull; {t.staff} Staff
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-right">
                  <div>
                    <span className="text-[10px] font-semibold text-purple-300 bg-purple-950/60 border border-purple-800/50 px-2 py-0.5 rounded">
                      {t.plan}
                    </span>
                    <p className="text-[9px] font-mono mt-1 font-bold text-emerald-400 flex items-center justify-end gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      {t.status}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] font-mono text-slate-400 flex-shrink-0">
            <span>Isolated Tenant Schemas: <strong className="text-slate-200">Enabled</strong></span>
            <span>RLS Security: <strong className="text-emerald-400">Enforced</strong></span>
          </div>
        </div>

        {/* Right Column: Platform Controls & Audit Action */}
        <div className="col-span-3 flex flex-col gap-3 min-h-0 overflow-hidden">
          <div className="bg-slate-900/80 border border-slate-800/80 rounded-xl p-4 flex-1 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 font-mono">
                  Platform Operations
                </span>
                <Lock className="w-4 h-4 text-rose-400" />
              </div>

              <div className="space-y-3">
                {/* Emergency Maintenance Mode */}
                <div className="p-3 bg-slate-950/80 rounded-lg border border-slate-800 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-slate-200">Maintenance Lock</p>
                    <p className="text-[10px] text-slate-500">Block tenant mutations</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMaintenanceMode(!maintenanceMode)}
                    className={`w-10 h-5 flex items-center rounded-full p-0.5 cursor-pointer transition-colors ${
                      maintenanceMode ? 'bg-rose-600' : 'bg-slate-700'
                    }`}
                  >
                    <div
                      className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                        maintenanceMode ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {/* Central DB Snapshot Backup */}
                <div className="p-3 bg-slate-950/80 rounded-lg border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold text-slate-200">Database Snapshot</p>
                      <p className="text-[10px] text-slate-500">Cross-tenant cold snapshot</p>
                    </div>
                    <Database className="w-4 h-4 text-blue-400" />
                  </div>
                  <button
                    type="button"
                    onClick={handleBackup}
                    disabled={backupRunning}
                    className="w-full flex items-center justify-center gap-1.5 py-1.5 text-xs font-semibold bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white rounded-lg transition-colors cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${backupRunning ? 'animate-spin' : ''}`} />
                    <span>{backupRunning ? 'Backing Up...' : 'Trigger Global Backup'}</span>
                  </button>
                  <p className="text-[9px] font-mono text-slate-500 text-center">Last: {lastBackup}</p>
                </div>
              </div>
            </div>

            <div className="p-2.5 bg-rose-950/20 border border-rose-900/40 rounded-lg text-[10px] text-rose-300 leading-snug">
              <span className="font-bold">CAUTION:</span> Actions executed here impact the global Moliaan cluster across all licensed merchant hotels.
            </div>
          </div>
        </div>
      </div>

      {/* Terminal Log Status Footer */}
      <div className="h-8 px-4 bg-slate-900 border border-slate-800 rounded-lg flex items-center justify-between text-[11px] font-mono text-slate-400 flex-shrink-0">
        <div className="flex items-center gap-2 truncate">
          <Terminal className="w-3.5 h-3.5 text-slate-500" />
          <span className="text-emerald-400 font-semibold">[SECURE TIER-4]</span>
          <span className="truncate">Multi-tenant schema boundaries enforced. Zero route leakage detected.</span>
        </div>
        <div className="flex items-center gap-3 font-mono text-[10px] text-slate-500">
          <span>PORT: 8443</span>
          <span>PROTOCOL: TLSv1.3</span>
        </div>
      </div>
    </div>
  );
};

export default SuperAdminPlaceholder;
