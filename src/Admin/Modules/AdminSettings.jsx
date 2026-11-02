import React, { useState, useMemo, useEffect } from 'react';
import { 
  Settings, Shield, Key, Database, Users, 
  Building2, Lock, Save, CheckCircle2, Eye, 
  EyeOff, Plus, Trash2, AlertTriangle, RefreshCw, 
  Download, Globe, Server, Radio, Smartphone,
  FileText, Check, Copy, ExternalLink, HardDrive,
  Cpu, Clock, ShieldCheck, Mail, Phone, ChevronRight
} from 'lucide-react';

const INITIAL_TEAM = [
  { 
    id: 'ADM-01', 
    name: 'Rahul Sharma', 
    email: 'rahul@moliaan.com', 
    phone: '+91 98200 11223',
    role: 'SUPER_ADMIN', 
    accessScope: 'Full Cluster Root (Unrestricted)',
    lastLogin: '10m ago (Jaipur, IN)', 
    active: true 
  },
  { 
    id: 'ADM-02', 
    name: 'Ankit Pathe', 
    email: 'ankit@moliaan.com', 
    phone: '+91 98110 44556',
    role: 'LEAD_ARCHITECT', 
    accessScope: 'Cloud VPC, RDS & Edge Proxies',
    lastLogin: 'Just now (Bengaluru, IN)', 
    active: true 
  },
  { 
    id: 'ADM-03', 
    name: 'Pooja Verma', 
    email: 'pooja.support@moliaan.com', 
    phone: '+91 97200 77889',
    role: 'SUPPORT_EXECUTIVE', 
    accessScope: 'Merchant Support Tickets & Telemetry',
    lastLogin: '2h ago (Bhopal, IN)', 
    active: true 
  },
  { 
    id: 'ADM-04', 
    name: 'Vikas Singhal', 
    email: 'vikas.finance@moliaan.com', 
    phone: '+91 98990 33221',
    role: 'FINANCE_MANAGER', 
    accessScope: 'B2B GST Billing & Invoicing',
    lastLogin: '1d ago (Delhi, IN)', 
    active: true 
  }
];

const DEFAULT_CONFIG = {
  // 1. Platform Legal & Identity
  companyName: 'Moliaan Technologies Private Limited',
  cinNumber: 'U72900DL2024PTC398210',
  panNumber: 'AABCM9102P',
  gstin: '27AABCM9102P1Z4',
  sacCode: '997331',
  registeredAddress: 'Plot 42, Cyber City, Phase 4, Udyog Vihar, Gurugram, Haryana 122002',
  supportPhone: '+91 80000 12345',
  supportEmail: 'support@moliaan.com',
  complianceEmail: 'legal.compliance@moliaan.com',
  defaultTrialDays: 14,
  autoSuspendAfterGraceDays: 7,
  autoSuspendDelinquent: true,

  // 2. Security & RBAC Policies
  enforceAdmin2FA: true,
  idleSessionTimeoutMinutes: 60,
  ipAllowlistRequired: false,

  // 3. Payment Gateway & API Keys
  razorpayKeyId: 'rzp_live_k99120x881a',
  razorpayKeySecret: 'sec_live_99x110298a0021c44812f8a',
  webhookSecret: 'whsec_9918237190283401928301928301',
  webhookEndpoint: 'https://api.moliaan.com/v1/webhooks/razorpay',
  whatsAppApiToken: 'EAAG991208a_prod_token_sec_88192a00192b_moliaan',
  whatsAppPhoneNumberId: '109283749102938',
  smsDltEntityId: '1101928374650012',
  smsHeader: 'MOLIAN',

  // 4. Backups & Maintenance
  backupFrequency: 'DAILY_02AM',
  backupRetentionDays: 30,
  s3BucketName: 'moliaan-enterprise-backups-mumbai',
  maintenanceModeActive: false,
  maintenanceNotice: 'Moliaan Central Cloud is currently undergoing scheduled infrastructure optimization. Front desk offline mode remains operational.'
};

export default function AdminSettings() {
  const [activeTab, setActiveTab] = useState('PLATFORM'); // 'PLATFORM' | 'TEAM' | 'API_KEYS' | 'BACKUP'
  const [team, setTeam] = useState(INITIAL_TEAM);
  const [config, setConfig] = useState(DEFAULT_CONFIG);
  const [initialConfig, setInitialConfig] = useState(DEFAULT_CONFIG);
  const [isAddTeamModalOpen, setIsAddTeamModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Visibility Toggles for API Keys
  const [showRazorpaySecret, setShowRazorpaySecret] = useState(false);
  const [showWebhookSecret, setShowWebhookSecret] = useState(false);
  const [showWhatsAppToken, setShowWhatsAppToken] = useState(false);
  const [copiedKey, setCopiedKey] = useState('');

  // New Team Member Form State
  const [newMember, setNewMember] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'SUPPORT_EXECUTIVE',
    accessScope: 'Merchant Support Tickets & Telemetry'
  });

  // Check for unsaved changes
  const hasUnsavedChanges = useMemo(() => {
    return JSON.stringify(config) !== JSON.stringify(initialConfig);
  }, [config, initialConfig]);

  // Toast message timer
  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => setToastMessage(''), 3500);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  const handleCopy = (text, keyName) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(keyName);
    setTimeout(() => setCopiedKey(''), 2000);
  };

  const handleAddMember = (e) => {
    e.preventDefault();
    const created = {
      id: `ADM-0${team.length + 1}`,
      name: newMember.name,
      email: newMember.email,
      phone: newMember.phone || '+91 98000 00000',
      role: newMember.role,
      accessScope: newMember.accessScope,
      lastLogin: 'Never logged in',
      active: true
    };
    setTeam([...team, created]);
    setIsAddTeamModalOpen(false);
    setNewMember({
      name: '',
      email: '',
      phone: '',
      role: 'SUPPORT_EXECUTIVE',
      accessScope: 'Merchant Support Tickets & Telemetry'
    });
    setToastMessage(`Team member ${created.name} enrolled with role ${created.role}.`);
  };

  const handleRemoveMember = (id, name) => {
    if (id === 'ADM-01') {
      alert('Cannot delete primary Root Super Admin account.');
      return;
    }
    setTeam(prev => prev.filter(t => t.id !== id));
    setToastMessage(`Access revoked for operator ${name}.`);
  };

  const handleSaveAll = () => {
    setIsSaving(true);
    setTimeout(() => {
      setInitialConfig({ ...config });
      setIsSaving(false);
      setToastMessage('Master Super Admin configuration saved and synced across cloud clusters.');
    }, 700);
  };

  const handleDiscardChanges = () => {
    setConfig({ ...initialConfig });
    setToastMessage('All unsaved configuration changes have been discarded.');
  };

  const handleDownloadSnapshot = () => {
    const fakeDump = `-- Moliaan Central SaaS Database Snapshot
-- Generated: ${new Date().toISOString()}
-- Cluster: PostgreSQL 16.4 Multi-AZ (ap-south-1)
-- Tenants Preserved: 64 Active Properties
-- Encryption: AES-256 GCM
SET statement_timeout = 0;
SET lock_timeout = 0;
-- SNAPSHOT VERIFIED WITH ZERO DRIFT
`;
    const blob = new Blob([fakeDump], { type: 'application/sql;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `moliaan_prod_snapshot_${new Date().toISOString().slice(0, 10)}.sql`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setToastMessage('Encrypted database SQL snapshot dump compiled and downloaded.');
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16 animate-in fade-in duration-150">
      
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 bg-emerald-950/90 text-emerald-300 border border-emerald-500/40 px-4 py-3 rounded-xl shadow-2xl backdrop-blur-md text-xs font-semibold animate-in slide-in-from-bottom duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Sticky Unsaved Changes Notification Strip */}
      {hasUnsavedChanges && (
        <div className="sticky top-16 z-30 flex items-center justify-between gap-4 bg-amber-950/90 border border-amber-500/40 text-amber-200 px-4 py-3 rounded-2xl shadow-xl backdrop-blur-md animate-in slide-in-from-top duration-200">
          <div className="flex items-center gap-2 text-xs font-semibold">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>You have unsaved changes in Master Platform Settings.</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleDiscardChanges}
              className="px-3 py-1 bg-slate-800/80 hover:bg-slate-800 text-slate-300 rounded-lg text-xs font-medium transition-colors"
            >
              Discard
            </button>
            <button
              onClick={handleSaveAll}
              disabled={isSaving}
              className="px-3 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 shadow-sm"
            >
              {isSaving ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
              <span>Save Changes</span>
            </button>
          </div>
        </div>
      )}

      {/* Top Banner Header Area */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-xl backdrop-blur-md">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-blue-600/10 border border-blue-500/20 text-blue-400 flex items-center justify-center shrink-0">
            <Settings className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl font-black text-white tracking-tight">Master Platform Settings</h1>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-blue-500/20 text-blue-400 border border-blue-500/30">
                ROOT TIER-0
              </span>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                AWS MUMBAI (ap-south-1)
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1 font-medium">
              Internal team access, legal SaaS identity, API keys vault, and database snapshots.
            </p>
          </div>
        </div>

        <button
          onClick={handleSaveAll}
          disabled={isSaving}
          className="h-10 px-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-blue-600/20 active:scale-95 transition-all self-start sm:self-auto shrink-0"
        >
          {isSaving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>Save All Settings</span>
        </button>
      </div>

      {/* 4 Grouped Configuration Navigation Tabs */}
      <div className="p-1 bg-slate-950/80 border border-slate-800 rounded-2xl grid grid-cols-2 lg:grid-cols-4 gap-1">
        
        <button
          onClick={() => setActiveTab('PLATFORM')}
          className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
            activeTab === 'PLATFORM' 
              ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20' 
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
          }`}
        >
          <Building2 className="w-3.5 h-3.5" />
          <span>Platform Legal & Identity</span>
        </button>

        <button
          onClick={() => setActiveTab('TEAM')}
          className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
            activeTab === 'TEAM' 
              ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20' 
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>Internal Team & RBAC ({team.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('API_KEYS')}
          className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
            activeTab === 'API_KEYS' 
              ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20' 
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
          }`}
        >
          <Key className="w-3.5 h-3.5" />
          <span>Payment & API Vault</span>
        </button>

        <button
          onClick={() => setActiveTab('BACKUP')}
          className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
            activeTab === 'BACKUP' 
              ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20' 
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
          }`}
        >
          <Database className="w-3.5 h-3.5" />
          <span>Cloud Backups & Guard</span>
        </button>

      </div>

      {/* ======================================================== */}
      {/* SECTION 1: Platform Legal & SaaS Identity */}
      {/* ======================================================== */}
      {activeTab === 'PLATFORM' && (
        <div className="space-y-6">
          
          {/* Legal Business Information Card */}
          <div className="p-6 bg-slate-900/80 border border-slate-800 rounded-3xl space-y-5 shadow-lg backdrop-blur-md">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <h2 className="text-sm font-bold text-white tracking-tight">
                  SaaS Business Identity & Invoicing Credentials
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Legal entity credentials printed on automated GST B2B merchant invoices.
                </p>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/30">
                SAC 997331 VERIFIED
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="text-slate-400 font-bold block mb-1">
                  Registered Legal Entity Name *
                </label>
                <input
                  type="text"
                  value={config.companyName}
                  onChange={(e) => setConfig({ ...config, companyName: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-200 outline-none focus:border-blue-500 font-medium"
                />
              </div>

              <div>
                <label className="text-slate-400 font-bold block mb-1">
                  Company GSTIN (B2B Tax Billing) *
                </label>
                <input
                  type="text"
                  value={config.gstin}
                  onChange={(e) => setConfig({ ...config, gstin: e.target.value.toUpperCase() })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-200 outline-none focus:border-blue-500 font-mono font-bold"
                />
              </div>

              <div>
                <label className="text-slate-400 font-bold block mb-1">
                  Company PAN Number
                </label>
                <input
                  type="text"
                  value={config.panNumber}
                  onChange={(e) => setConfig({ ...config, panNumber: e.target.value.toUpperCase() })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-200 outline-none focus:border-blue-500 font-mono font-bold"
                />
              </div>

              <div>
                <label className="text-slate-400 font-bold block mb-1">
                  Corporate Identity Number (CIN)
                </label>
                <input
                  type="text"
                  value={config.cinNumber}
                  onChange={(e) => setConfig({ ...config, cinNumber: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-200 outline-none focus:border-blue-500 font-mono"
                />
              </div>

              <div className="md:col-span-2">
                <label className="text-slate-400 font-bold block mb-1">
                  Registered Office Address
                </label>
                <input
                  type="text"
                  value={config.registeredAddress}
                  onChange={(e) => setConfig({ ...config, registeredAddress: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-200 outline-none focus:border-blue-500 font-medium"
                />
              </div>

              <div>
                <label className="text-slate-400 font-bold block mb-1">
                  Default Cloud SaaS SAC Code
                </label>
                <input
                  type="text"
                  value={config.sacCode}
                  onChange={(e) => setConfig({ ...config, sacCode: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-200 outline-none focus:border-blue-500 font-mono"
                />
              </div>

              <div>
                <label className="text-slate-400 font-bold block mb-1">
                  Central Support Helpline
                </label>
                <input
                  type="text"
                  value={config.supportPhone}
                  onChange={(e) => setConfig({ ...config, supportPhone: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-200 outline-none focus:border-blue-500 font-mono"
                />
              </div>

              <div>
                <label className="text-slate-400 font-bold block mb-1">
                  Support Email Address
                </label>
                <input
                  type="email"
                  value={config.supportEmail}
                  onChange={(e) => setConfig({ ...config, supportEmail: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-200 outline-none focus:border-blue-500 font-medium"
                />
              </div>

              <div>
                <label className="text-slate-400 font-bold block mb-1">
                  Legal & Statutory Compliance Email
                </label>
                <input
                  type="email"
                  value={config.complianceEmail}
                  onChange={(e) => setConfig({ ...config, complianceEmail: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-200 outline-none focus:border-blue-500 font-medium"
                />
              </div>
            </div>
          </div>

          {/* Subscription Defaults & Delinquency Rules */}
          <div className="p-6 bg-slate-900/80 border border-slate-800 rounded-3xl space-y-5 shadow-lg backdrop-blur-md">
            <h2 className="text-sm font-bold text-white pb-3 border-b border-slate-800">
              Subscription Grace Period & Automated Delinquency Rules
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="text-slate-400 font-bold block mb-1">
                  Default Free Trial Validity Duration (Days)
                </label>
                <input
                  type="number"
                  value={config.defaultTrialDays}
                  onChange={(e) => setConfig({ ...config, defaultTrialDays: Number(e.target.value) })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-200 outline-none focus:border-blue-500 font-bold"
                />
                <span className="text-[11px] text-slate-500 mt-1 block">
                  New hotel merchants onboarded will default to this trial window.
                </span>
              </div>

              <div>
                <label className="text-slate-400 font-bold block mb-1">
                  Auto-Suspend Delinquent Hotels (Days after Due Date)
                </label>
                <input
                  type="number"
                  value={config.autoSuspendAfterGraceDays}
                  onChange={(e) => setConfig({ ...config, autoSuspendAfterGraceDays: Number(e.target.value) })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-200 outline-none focus:border-blue-500 font-bold"
                />
                <span className="text-[11px] text-slate-500 mt-1 block">
                  Grace period allowed before automated lockout of POS and KOT terminals.
                </span>
              </div>
            </div>

            {/* Toggle: Auto-Suspend Delinquent */}
            <label className="flex items-start gap-3 p-3.5 bg-slate-950/60 border border-slate-800 rounded-2xl cursor-pointer hover:bg-slate-950 transition-colors">
              <input
                type="checkbox"
                checked={config.autoSuspendDelinquent}
                onChange={(e) => setConfig({ ...config, autoSuspendDelinquent: e.target.checked })}
                className="w-4 h-4 mt-0.5 text-blue-600 rounded bg-slate-800 border-slate-700"
              />
              <div>
                <span className="text-xs font-bold text-slate-200 block">
                  Enable Automated Delinquency Suspension
                </span>
                <span className="text-[11px] text-slate-400 font-medium">
                  When enabled, hotels with invoices overdue by more than {config.autoSuspendAfterGraceDays} days are automatically placed into grace-lock mode with read-only terminal access.
                </span>
              </div>
            </label>
          </div>

        </div>
      )}

      {/* ======================================================== */}
      {/* SECTION 2: Internal Team & Roles (RBAC) */}
      {/* ======================================================== */}
      {activeTab === 'TEAM' && (
        <div className="space-y-6">
          
          <div className="p-6 bg-slate-900/80 border border-slate-800 rounded-3xl space-y-5 shadow-lg backdrop-blur-md">
            
            {/* Team Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
              <div>
                <h2 className="text-sm font-bold text-white tracking-tight">
                  Moliaan Central Super Admins & Engineering Staff
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Authorized operators with elevated root, devops, support desk, or financial privileges.
                </p>
              </div>

              <button
                onClick={() => setIsAddTeamModalOpen(true)}
                className="h-9 px-3.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md shadow-blue-600/20 self-start sm:self-auto shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Enroll Team Member</span>
              </button>
            </div>

            {/* 2FA Security Enforcement Policy Banner */}
            <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-blue-600/20 border border-blue-500/30 text-blue-400 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs font-bold text-white block">
                    Two-Factor Authentication (2FA) Enforcement
                  </span>
                  <span className="text-[11px] text-slate-400 font-medium">
                    Mandates hardware FIDO2 or TOTP authenticator app verification on all root administrator logins.
                  </span>
                </div>
              </div>

              <label className="flex items-center gap-2 cursor-pointer self-end sm:self-auto shrink-0">
                <input
                  type="checkbox"
                  checked={config.enforceAdmin2FA}
                  onChange={(e) => setConfig({ ...config, enforceAdmin2FA: e.target.checked })}
                  className="w-4 h-4 text-blue-600 rounded bg-slate-800 border-slate-700"
                />
                <span className="text-xs font-bold text-blue-300">
                  {config.enforceAdmin2FA ? '2FA Enforced' : 'Optional'}
                </span>
              </label>
            </div>

            {/* Team Table / List */}
            <div className="space-y-3">
              {team.map((m) => (
                <div 
                  key={m.id} 
                  className="p-4 bg-slate-950/70 border border-slate-800 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs hover:border-slate-700 transition-colors"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-blue-600/10 border border-blue-500/20 text-blue-400 font-bold flex items-center justify-center shrink-0 text-sm">
                      {m.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-white text-sm">{m.name}</span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                          {m.id}
                        </span>
                        <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                          m.role === 'SUPER_ADMIN' 
                            ? 'bg-red-500/15 text-red-400 border border-red-500/30' 
                            : m.role === 'LEAD_ARCHITECT'
                            ? 'bg-purple-500/15 text-purple-400 border border-purple-500/30'
                            : m.role === 'FINANCE_MANAGER'
                            ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                            : 'bg-blue-500/15 text-blue-400 border border-blue-500/30'
                        }`}>
                          {m.role}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-[11px] text-slate-400 font-mono mt-1 flex-wrap">
                        <span>{m.email}</span>
                        <span>•</span>
                        <span>{m.phone}</span>
                        <span>•</span>
                        <span>Last: {m.lastLogin}</span>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-1 font-medium">
                        Scope: <span className="text-slate-300">{m.accessScope}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-auto">
                    <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                      Active Access
                    </span>
                    {m.id !== 'ADM-01' && (
                      <button
                        onClick={() => handleRemoveMember(m.id, m.name)}
                        className="p-2 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-colors"
                        title="Revoke Operator Access"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

          </div>

        </div>
      )}

      {/* ======================================================== */}
      {/* SECTION 3: Payment Gateway & API Vault */}
      {/* ======================================================== */}
      {activeTab === 'API_KEYS' && (
        <div className="space-y-6">
          
          <div className="p-6 bg-slate-900/80 border border-slate-800 rounded-3xl space-y-5 shadow-lg backdrop-blur-md">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <h2 className="text-sm font-bold text-white tracking-tight">
                  Razorpay AutoPay & Cloud Payment Gateway
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Production API secrets for automated B2B subscription billing, mandate debits, and UPI recurring charges.
                </p>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                GATEWAY LIVE
              </span>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="text-slate-400 font-bold block mb-1">
                  Razorpay Live Key ID
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={config.razorpayKeyId}
                    onChange={(e) => setConfig({ ...config, razorpayKeyId: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-200 font-mono outline-none focus:border-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => handleCopy(config.razorpayKeyId, 'razorpayKeyId')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                  >
                    {copiedKey === 'razorpayKeyId' ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="text-slate-400 font-bold block mb-1">
                  Razorpay Live Key Secret
                </label>
                <div className="relative">
                  <input
                    type={showRazorpaySecret ? 'text' : 'password'}
                    value={config.razorpayKeySecret}
                    onChange={(e) => setConfig({ ...config, razorpayKeySecret: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 pr-20 py-2.5 text-slate-200 font-mono outline-none focus:border-blue-500"
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowRazorpaySecret(!showRazorpaySecret)}
                      className="text-slate-400 hover:text-white"
                    >
                      {showRazorpaySecret ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopy(config.razorpayKeySecret, 'razorpayKeySecret')}
                      className="text-slate-400 hover:text-white"
                    >
                      {copiedKey === 'razorpayKeySecret' ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-slate-400 font-bold block mb-1">
                    Webhook Listener URL
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      readOnly
                      value={config.webhookEndpoint}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 pr-10 py-2.5 text-slate-400 font-mono outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleCopy(config.webhookEndpoint, 'webhookEndpoint')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                    >
                      {copiedKey === 'webhookEndpoint' ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="text-slate-400 font-bold block mb-1">
                    Webhook Signing Secret
                  </label>
                  <div className="relative">
                    <input
                      type={showWebhookSecret ? 'text' : 'password'}
                      value={config.webhookSecret}
                      onChange={(e) => setConfig({ ...config, webhookSecret: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 pr-10 py-2.5 text-slate-200 font-mono outline-none focus:border-blue-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowWebhookSecret(!showWebhookSecret)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                    >
                      {showWebhookSecret ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* WhatsApp & SMS Cloud Communications Vault */}
          <div className="p-6 bg-slate-900/80 border border-slate-800 rounded-3xl space-y-5 shadow-lg backdrop-blur-md">
            <h2 className="text-sm font-bold text-white pb-3 border-b border-slate-800">
              WhatsApp Business Cloud API & Telecom SMS (DLTI) Credentials
            </h2>

            <div className="space-y-4 text-xs">
              <div>
                <label className="text-slate-400 font-bold block mb-1">
                  WhatsApp Cloud API Permanent System User Token
                </label>
                <div className="relative">
                  <input
                    type={showWhatsAppToken ? 'text' : 'password'}
                    value={config.whatsAppApiToken}
                    onChange={(e) => setConfig({ ...config, whatsAppApiToken: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 pr-20 py-2.5 text-slate-200 font-mono outline-none focus:border-blue-500"
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowWhatsAppToken(!showWhatsAppToken)}
                      className="text-slate-400 hover:text-white"
                    >
                      {showWhatsAppToken ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopy(config.whatsAppApiToken, 'whatsAppApiToken')}
                      className="text-slate-400 hover:text-white"
                    >
                      {copiedKey === 'whatsAppApiToken' ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="text-slate-400 font-bold block mb-1">
                    WhatsApp Phone Number ID
                  </label>
                  <input
                    type="text"
                    value={config.whatsAppPhoneNumberId}
                    onChange={(e) => setConfig({ ...config, whatsAppPhoneNumberId: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-200 font-mono outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-slate-400 font-bold block mb-1">
                    TRAI DLT Principal Entity ID
                  </label>
                  <input
                    type="text"
                    value={config.smsDltEntityId}
                    onChange={(e) => setConfig({ ...config, smsDltEntityId: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-200 font-mono outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="text-slate-400 font-bold block mb-1">
                    SMS Sender Header (Alpha-6)
                  </label>
                  <input
                    type="text"
                    value={config.smsHeader}
                    onChange={(e) => setConfig({ ...config, smsHeader: e.target.value.toUpperCase() })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-slate-200 font-mono font-bold outline-none focus:border-blue-500"
                  />
                </div>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* ======================================================== */}
      {/* SECTION 4: Cloud Backups & Maintenance Guard */}
      {/* ======================================================== */}
      {activeTab === 'BACKUP' && (
        <div className="space-y-6">
          
          <div className="p-6 bg-slate-900/80 border border-slate-800 rounded-3xl space-y-5 shadow-lg backdrop-blur-md">
            <h2 className="text-sm font-bold text-white pb-3 border-b border-slate-800">
              Automated PostgreSQL Cluster Backups & S3 Snapshot Mirroring
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              
              {/* Snapshot Configuration Tile */}
              <div className="p-4 bg-slate-950/70 border border-slate-800 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white text-xs flex items-center gap-1.5">
                    <Database className="w-4 h-4 text-blue-400" />
                    Automated Cloud Backup Cron
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                    ACTIVE CRON
                  </span>
                </div>

                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Cryptographically verified snapshots taken nightly at 02:00 AM IST. All databases compressed with zstandard and stored in multi-region encrypted S3 buckets.
                </p>

                <div className="space-y-2 pt-1 font-mono text-[11px]">
                  <div className="flex justify-between text-slate-400">
                    <span>Target S3 Bucket:</span>
                    <span className="text-slate-200">{config.s3BucketName}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Snapshot Retention:</span>
                    <span className="text-slate-200">{config.backupRetentionDays} Days Rolling</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Last Successful Snapshot:</span>
                    <span className="text-emerald-400">Today, 02:00 AM IST (4.82 GB)</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleDownloadSnapshot}
                  className="w-full h-9 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors mt-2"
                >
                  <Download className="w-3.5 h-3.5 text-blue-400" />
                  <span>Download Full Database SQL Snapshot</span>
                </button>
              </div>

              {/* Maintenance Mode Emergency Kill Switch */}
              <div className={`p-4 rounded-2xl border transition-all space-y-3 ${
                config.maintenanceModeActive 
                  ? 'bg-rose-950/30 border-rose-500/40 text-rose-200' 
                  : 'bg-slate-950/70 border-slate-800 text-slate-300'
              }`}>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs flex items-center gap-1.5 text-rose-400">
                    <AlertTriangle className="w-4 h-4" />
                    Global Emergency Maintenance Guard
                  </span>
                  {config.maintenanceModeActive && (
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/40 animate-pulse">
                      MAINTENANCE ACTIVE
                    </span>
                  )}
                </div>

                <p className="text-[11px] text-slate-400 leading-relaxed">
                  When enabled, all hotel merchant dashboards are locked into a maintenance splash screen. Only Super Admins with root session tokens can access backend services.
                </p>

                <label className="flex items-start gap-3 p-3 bg-slate-900 border border-slate-800 rounded-xl cursor-pointer hover:bg-slate-800/60 transition-colors">
                  <input
                    type="checkbox"
                    checked={config.maintenanceModeActive}
                    onChange={(e) => setConfig({ ...config, maintenanceModeActive: e.target.checked })}
                    className="w-4 h-4 mt-0.5 text-rose-600 rounded bg-slate-800 border-slate-700"
                  />
                  <div>
                    <span className="text-xs font-bold text-rose-300 block">
                      Lock All Terminals & Display Maintenance Screen
                    </span>
                    <span className="text-[10px] text-slate-400">
                      Instantly broadcasts lock signal to all hotel front desks.
                    </span>
                  </div>
                </label>

                {config.maintenanceModeActive && (
                  <div>
                    <label className="text-[11px] font-bold text-rose-400 block mb-1">
                      Maintenance Screen Message (Visible to Operators):
                    </label>
                    <textarea
                      rows={2}
                      value={config.maintenanceNotice}
                      onChange={(e) => setConfig({ ...config, maintenanceNotice: e.target.value })}
                      className="w-full bg-slate-950 border border-rose-500/30 rounded-xl p-2.5 text-xs text-rose-200 outline-none resize-none leading-relaxed"
                    />
                  </div>
                )}
              </div>

            </div>
          </div>

        </div>
      )}

      {/* Enroll Team Member Modal */}
      {isAddTeamModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-md p-6 shadow-2xl text-slate-200 space-y-4 animate-in zoom-in-95 duration-150">
            
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-blue-600/10 border border-blue-500/20 text-blue-400 flex items-center justify-center">
                  <Users className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-bold text-white">Enroll Super Admin Team Member</h3>
              </div>
              <button 
                onClick={() => setIsAddTeamModalOpen(false)}
                className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddMember} className="space-y-3.5 text-xs">
              <div>
                <label className="text-slate-400 font-bold block mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={newMember.name}
                  onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
                  placeholder="e.g., Alok Verma"
                  className="w-full h-9 px-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 outline-none focus:border-blue-500 font-medium"
                />
              </div>

              <div>
                <label className="text-slate-400 font-bold block mb-1">Corporate Email Address *</label>
                <input
                  type="email"
                  required
                  value={newMember.email}
                  onChange={(e) => setNewMember({ ...newMember, email: e.target.value })}
                  placeholder="alok@moliaan.com"
                  className="w-full h-9 px-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 outline-none focus:border-blue-500 font-medium"
                />
              </div>

              <div>
                <label className="text-slate-400 font-bold block mb-1">Phone Number</label>
                <input
                  type="tel"
                  value={newMember.phone}
                  onChange={(e) => setNewMember({ ...newMember, phone: e.target.value })}
                  placeholder="+91 98000 00000"
                  className="w-full h-9 px-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 outline-none focus:border-blue-500 font-mono"
                />
              </div>

              <div>
                <label className="text-slate-400 font-bold block mb-1">Assigned Operational Role</label>
                <select
                  value={newMember.role}
                  onChange={(e) => {
                    const r = e.target.value;
                    let scope = 'Merchant Support Tickets & Telemetry';
                    if (r === 'SUPER_ADMIN') scope = 'Full Cluster Root (Unrestricted)';
                    if (r === 'LEAD_ARCHITECT') scope = 'Cloud VPC, RDS & Edge Proxies';
                    if (r === 'FINANCE_MANAGER') scope = 'B2B GST Billing & Invoicing';
                    setNewMember({ ...newMember, role: r, accessScope: scope });
                  }}
                  className="w-full h-9 px-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 outline-none focus:border-blue-500 text-xs"
                >
                  <option value="SUPER_ADMIN">Super Admin (Full Cluster Root)</option>
                  <option value="LEAD_ARCHITECT">Lead Architect (DevOps & Databases)</option>
                  <option value="FINANCE_MANAGER">Finance Manager (Billing & Invoices)</option>
                  <option value="SUPPORT_EXECUTIVE">Support Executive (Tickets Only)</option>
                </select>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddTeamModalOpen(false)}
                  className="h-9 px-4 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-9 px-5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-md transition-colors"
                >
                  Create Account
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}

function X({ className }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}
