import React, { useState, useMemo, useEffect } from 'react';
import { 
  ShieldAlert, ShieldCheck, AlertTriangle, AlertOctagon,
  Search, Filter, Download, ArrowUpRight, CheckCircle2, 
  Clock, X, ExternalLink, RefreshCw, Activity, Terminal,
  Laptop, Server, Lock, Unlock, Eye, Copy, Check,
  Radio, Database, UserCheck, Flame, ChevronRight, FileCode
} from 'lucide-react';

const INITIAL_LOGS = [
  {
    id: 'EVT-90421',
    timestamp: '2026-11-02 14:48:12',
    relativeTime: '2 mins ago',
    severity: 'CRITICAL',
    category: 'FINANCIAL',
    hotelName: 'Grand Imperial Palace',
    propertyCode: 'HTL-101',
    terminalId: 'POS-FRONT-02',
    terminalType: 'Desktop POS Terminal',
    operator: 'Rajesh Sharma',
    role: 'CASHIER',
    actionSummary: 'Unauthorized billing void override on settled banquet invoice #INV-9921 (₹45,800) without GM counter-signature.',
    clientIp: '103.21.144.18',
    location: 'Jaipur, Rajasthan (IN)',
    status: 'FLAGGED',
    macAddress: '7A:3F:92:4B:C1:20',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/128.0 MoliaanDesktop/4.2.1',
    tamperHash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    metadata: {
      invoiceId: 'INV-9921',
      originalAmount: 45800,
      newAmount: 0,
      discountOverride: '100%',
      supervisorPinBypassed: true,
      drawerBalanceImpact: '-45800 INR',
      authMethod: 'MANUAL_CASHIER_KEY',
      sessionToken: 'tok_live_csh_98124b81'
    }
  },
  {
    id: 'EVT-90420',
    timestamp: '2026-11-02 14:41:05',
    relativeTime: '9 mins ago',
    severity: 'CRITICAL',
    category: 'AUTH_BREACH',
    hotelName: 'Sea Mist Residency',
    propertyCode: 'HTL-102',
    terminalId: 'API-GW-EXTERNAL',
    terminalType: 'Cloud REST Gateway',
    operator: 'UNKNOWN (Automated Bot)',
    role: 'ANONYMOUS',
    actionSummary: 'Brute-force credential stuffing attack detected against owner root endpoint (14 failed attempts in 32s).',
    clientIp: '185.220.101.42',
    location: 'Frankfurt, Hesse (DE) - Tor Node',
    status: 'AUTO_BLOCKED',
    macAddress: '00:00:00:00:00:00',
    userAgent: 'Python-urllib/3.10 requests/2.31.0',
    tamperHash: '4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945',
    metadata: {
      attackVector: 'DICTIONARY_CREDENTIAL_STUFFING',
      targetedEndpoint: '/api/v1/auth/admin-login',
      attemptCount: 14,
      thresholdExceeded: true,
      firewallAction: 'IP_DROP_RULE_APPLIED_24H',
      wafRuleTriggered: 'WAF-SEC-0912-BRUTE-FORCE'
    }
  },
  {
    id: 'EVT-90419',
    timestamp: '2026-11-02 14:32:19',
    relativeTime: '18 mins ago',
    severity: 'CRITICAL',
    category: 'AUTH_BREACH',
    hotelName: 'The Urban Loft Suites',
    propertyCode: 'HTL-105',
    terminalId: 'DESK-AUDIT-01',
    terminalType: 'Front Desk Master PC',
    operator: 'Vikas Mehra',
    role: 'NIGHT_AUDITOR',
    actionSummary: 'Emergency night audit forced day-closure triggered outside designated business hours from foreign subnet.',
    clientIp: '49.36.12.88',
    location: 'Mumbai, Maharashtra (IN)',
    status: 'UNDER_REVIEW',
    macAddress: 'BC:D0:74:11:8A:F2',
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605.1.15',
    tamperHash: '8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918',
    metadata: {
      operation: 'FORCE_POST_NIGHT_AUDIT',
      currentBusinessDate: '2026-11-02',
      rolledBusinessDate: '2026-11-03',
      unpostedFolios: 8,
      ledgerDiscrepancy: '₹12,400 Unbalanced Room Charges',
      geoFenceViolation: true,
      trustedSubnetExpected: '192.168.105.0/24'
    }
  },
  {
    id: 'EVT-90418',
    timestamp: '2026-11-02 14:15:40',
    relativeTime: '34 mins ago',
    severity: 'WARNING',
    category: 'ROLE_CHANGE',
    hotelName: 'Hotel Royal Orchid',
    propertyCode: 'HTL-104',
    terminalId: 'WEB-MGMT-CONSOLE',
    terminalType: 'Management Web Portal',
    operator: 'Pooja Verma',
    role: 'HOTEL_ADMIN',
    actionSummary: 'Staff privilege escalation: Granted uninhibited database export and rate modification rights to user "c_amit".',
    clientIp: '117.201.8.99',
    location: 'Bhopal, MP (IN)',
    status: 'ACKNOWLEDGED',
    macAddress: 'E4:5F:01:99:3C:A7',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Edge/128.0.0.0',
    tamperHash: 'ca978112ca1bbdcafac231b39a23dc4da786eff8147c4e72b9807785afee48bb',
    metadata: {
      targetUserId: 'USR-8910 (c_amit)',
      previousRole: 'FRONT_DESK_EXECUTIVE',
      updatedRole: 'DEPUTY_GENERAL_MANAGER',
      permissionsAdded: ['CAN_EXPORT_GUEST_FOLIOS', 'CAN_MODIFY_BASE_ROOM_TARIFFS', 'CAN_OVERRIDE_GST_SLABS'],
      twoFactorBypassed: false
    }
  },
  {
    id: 'EVT-90417',
    timestamp: '2026-11-02 13:58:22',
    relativeTime: '51 mins ago',
    severity: 'WARNING',
    category: 'TERMINAL_ALERT',
    hotelName: 'Hilltop Heritage Resort',
    propertyCode: 'HTL-106',
    terminalId: 'KOT-PRN-03',
    terminalType: 'Network Thermal KOT Dispatcher',
    operator: 'System Daemon',
    role: 'SYSTEM_SERVICE',
    actionSummary: 'Kitchen display printer heartbeat dropped. 26 KOT tickets queued offline with high thermal buffer usage.',
    clientIp: '192.168.1.140',
    location: 'Shimla, HP (IN) - Local LAN',
    status: 'ACKNOWLEDGED',
    macAddress: '00:1B:44:11:3A:B7',
    userAgent: 'MoliaanHardwareAgent/1.4.0 (ARM Linux)',
    tamperHash: '11a8a237604f1109f2732f69717015e291d736a65e71e8211a72f99a35e99c47',
    metadata: {
      deviceModel: 'Epson TM-T88VI Thermal',
      port: 9100,
      offlineQueueCount: 26,
      oldestPendingJobSec: 412,
      lastPaperSensorStatus: 'ROLL_LOW_WARNING'
    }
  },
  {
    id: 'EVT-90416',
    timestamp: '2026-11-02 13:42:01',
    relativeTime: '1 hr ago',
    severity: 'WARNING',
    category: 'FAILED_AUTH',
    hotelName: 'Grand Imperial Palace',
    propertyCode: 'HTL-101',
    terminalId: 'POS-FRONT-01',
    terminalType: 'Front Desk Quick POS',
    operator: 'Karan Joshi',
    role: 'FRONT_DESK',
    actionSummary: 'Three consecutive incorrect supervisor override PIN attempts entered to bypass maximum 30% room discount cap.',
    clientIp: '103.21.144.18',
    location: 'Jaipur, Rajasthan (IN)',
    status: 'FLAGGED',
    macAddress: '7A:3F:92:4B:C1:19',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/128.0',
    tamperHash: '3a7bd3e2360a3d29eea436fcfb7e44c735d117c42d1c1835420b6b9942dd4f1b',
    metadata: {
      requestedDiscount: '45.0%',
      allowedDiscount: '15.0%',
      targetFolio: 'FL-2026-4412',
      terminalLockedDuration: '5 minutes',
      failedPinAttempts: 3
    }
  },
  {
    id: 'EVT-90415',
    timestamp: '2026-11-02 13:10:45',
    relativeTime: '1.5 hrs ago',
    severity: 'INFO',
    category: 'TERMINAL_ALERT',
    hotelName: 'Sea Mist Residency',
    propertyCode: 'HTL-102',
    terminalId: 'DESK-MAIN-01',
    terminalType: 'Reception Workstation',
    operator: 'Suresh Nair',
    role: 'FRONT_DESK',
    actionSummary: 'Morning shift closure completed. Physical cash counted (₹24,500) matched electronic system tally (₹24,500) perfectly.',
    clientIp: '115.112.44.22',
    location: 'Goa, GA (IN)',
    status: 'VERIFIED',
    macAddress: 'F0:2F:74:9C:31:0A',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Firefox/130.0',
    tamperHash: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
    metadata: {
      shiftId: 'SHIFT-2026-11-02-MORN',
      cashOpening: 5000,
      cashCollections: 19500,
      upiCollections: 42100,
      cardCollections: 38200,
      discrepancy: 0,
      handoverToUser: 'USR-7712 (Ramesh K.)'
    }
  },
  {
    id: 'EVT-90414',
    timestamp: '2026-11-02 12:30:00',
    relativeTime: '2.3 hrs ago',
    severity: 'INFO',
    category: 'SYSTEM_INFRA',
    hotelName: 'Moliaan Multi-Tenant Cluster',
    propertyCode: 'CLOUD-MOL-01',
    terminalId: 'RDS-PRIMARY-01',
    terminalType: 'Cloud PostgreSQL Cluster',
    operator: 'Automated Snapshot Service',
    role: 'SYSTEM_SERVICE',
    actionSummary: 'Cryptographic point-in-time snapshot of 6 tenants completed. SHA-256 archive synced to AWS S3 Mumbai (ap-south-1).',
    clientIp: '10.0.12.4',
    location: 'Internal VPC Subnet (ap-south-1)',
    status: 'VERIFIED',
    macAddress: 'INTERNAL_VPC_VETH',
    userAgent: 'MoliaanDatabaseWorker/2.4 (Go runtime)',
    tamperHash: '5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8',
    metadata: {
      snapshotSize: '4.82 GB (Compressed zstd)',
      tablesSnapshotted: 68,
      tenantsPreserved: 6,
      s3Bucket: 'moliaan-enterprise-backups-mumbai',
      s3Key: 'snapshots/2026-11-02/pg_cluster_123000.tar.zst',
      snapshotDurationSec: 42.1
    }
  },
  {
    id: 'EVT-90413',
    timestamp: '2026-11-02 11:45:18',
    relativeTime: '3 hrs ago',
    severity: 'INFO',
    category: 'CHECKIN_AUDIT',
    hotelName: 'The Urban Loft Suites',
    propertyCode: 'HTL-105',
    terminalId: 'DESK-CHECKIN-02',
    terminalType: 'Touch Kiosk Reception',
    operator: 'Anita Sen',
    role: 'FRONT_DESK',
    actionSummary: 'Guest express check-in verified for Room #402 with Government DigiLocker Aadhaar e-KYC signature.',
    clientIp: '122.160.10.55',
    location: 'Bengaluru, Karnataka (IN)',
    status: 'VERIFIED',
    macAddress: 'A0:CE:C8:11:4F:92',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/128.0',
    tamperHash: '4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a',
    metadata: {
      guestNameMasked: 'Dr. Rahul M*****',
      kycProvider: 'UIDAI_DIGILOCKER_XML',
      aadhaarLast4: '8821',
      roomNumber: '402 (Deluxe Suite)',
      bookingRef: 'BKG-2026-7819',
      policeVerificationFormGenerated: true
    }
  },
  {
    id: 'EVT-90412',
    timestamp: '2026-11-02 10:00:03',
    relativeTime: '4.8 hrs ago',
    severity: 'INFO',
    category: 'SYSTEM_INFRA',
    hotelName: 'Moliaan Edge Gateway',
    propertyCode: 'CLOUD-MOL-EDGE',
    terminalId: 'EDGE-IN-01',
    terminalType: 'Cloudflare Zero Trust Edge',
    operator: 'Cloudflare Cert Manager',
    role: 'SYSTEM_SERVICE',
    actionSummary: 'Automated 90-day wildcard SSL certificate renewal for *.moliaan.com verified and deployed to edge proxies.',
    clientIp: '172.64.80.1',
    location: 'Cloudflare Global Edge Anycast',
    status: 'VERIFIED',
    macAddress: 'EDGE_ANYCAST_PROXY',
    userAgent: 'Certbot/2.9.0 (Let\'s Encrypt ACME v2)',
    tamperHash: 'ef2d127de37b942baad06145e54b0c619a1f22327b2ebbcfbec78f5564afe39d',
    metadata: {
      certificateIssuer: "Let's Encrypt Authority X3",
      validFrom: '2026-11-02 00:00:00 UTC',
      validUntil: '2027-01-31 23:59:59 UTC',
      keyAlgorithm: 'ECDSA P-384 with SHA-384',
      domainsCovered: ['*.moliaan.com', 'admin.moliaan.com', 'api.moliaan.com']
    }
  }
];

export default function AuditLogs() {
  const [logs, setLogs] = useState(INITIAL_LOGS);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategoryFilter, setActiveCategoryFilter] = useState('ALL');
  const [activeSeverityFilter, setActiveSeverityFilter] = useState('ALL');
  const [isLiveStreaming, setIsLiveStreaming] = useState(true);
  const [streamTimer, setStreamTimer] = useState(5);
  const [selectedLog, setSelectedLog] = useState(null);
  const [copiedHash, setCopiedHash] = useState(false);
  const [copiedPayload, setCopiedPayload] = useState(false);
  const [actionSuccessNotice, setActionSuccessNotice] = useState('');

  // Simulated real-time stream countdown
  useEffect(() => {
    if (!isLiveStreaming) return;
    const interval = setInterval(() => {
      setStreamTimer((prev) => {
        if (prev <= 1) {
          return 5;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isLiveStreaming]);

  // Temporary notice timeout
  useEffect(() => {
    if (actionSuccessNotice) {
      const timer = setTimeout(() => setActionSuccessNotice(''), 3000);
      return () => clearTimeout(timer);
    }
  }, [actionSuccessNotice]);

  // Compute Telemetry KPIs
  const kpis = useMemo(() => {
    const totalEvents = 18420;
    const criticalCount = logs.filter(l => l.severity === 'CRITICAL').length;
    const warningCount = logs.filter(l => l.severity === 'WARNING').length;
    const activeNodes = 348;
    return {
      totalEvents: totalEvents.toLocaleString(),
      criticalCount,
      warningCount,
      activeNodes
    };
  }, [logs]);

  // Filtered Logs
  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      // 1. Category Filter Chip
      if (activeCategoryFilter === 'CRITICAL' && log.severity !== 'CRITICAL') return false;
      if (activeCategoryFilter === 'FAILED_AUTH' && log.category !== 'AUTH_BREACH' && log.category !== 'FAILED_AUTH') return false;
      if (activeCategoryFilter === 'FINANCIAL' && log.category !== 'FINANCIAL') return false;
      if (activeCategoryFilter === 'TERMINAL' && log.category !== 'TERMINAL_ALERT' && log.category !== 'ROLE_CHANGE') return false;

      // 2. Severity Filter
      if (activeSeverityFilter !== 'ALL' && log.severity !== activeSeverityFilter) return false;

      // 3. Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchId = log.id.toLowerCase().includes(q);
        const matchHotel = log.hotelName.toLowerCase().includes(q);
        const matchCode = log.propertyCode.toLowerCase().includes(q);
        const matchOperator = log.operator.toLowerCase().includes(q);
        const matchIp = log.clientIp.toLowerCase().includes(q);
        const matchAction = log.actionSummary.toLowerCase().includes(q);
        const matchTerminal = log.terminalId.toLowerCase().includes(q);
        if (!matchId && !matchHotel && !matchCode && !matchOperator && !matchIp && !matchAction && !matchTerminal) {
          return false;
        }
      }

      return true;
    });
  }, [logs, activeCategoryFilter, activeSeverityFilter, searchQuery]);

  // Copy helper
  const handleCopy = (text, type) => {
    navigator.clipboard.writeText(text);
    if (type === 'hash') {
      setCopiedHash(true);
      setTimeout(() => setCopiedHash(false), 2000);
    } else if (type === 'payload') {
      setCopiedPayload(true);
      setTimeout(() => setCopiedPayload(false), 2000);
    }
  };

  // Mark Log as Acknowledged
  const handleAcknowledge = (logId) => {
    setLogs(prev => prev.map(l => l.id === logId ? { ...l, status: 'ACKNOWLEDGED' } : l));
    if (selectedLog && selectedLog.id === logId) {
      setSelectedLog(prev => ({ ...prev, status: 'ACKNOWLEDGED' }));
    }
    setActionSuccessNotice(`Security incident ${logId} marked as Reviewed & Acknowledged.`);
  };

  // Quarantine Operator Session
  const handleQuarantine = (log) => {
    setLogs(prev => prev.map(l => l.id === log.id ? { ...l, status: 'TERMINATED' } : l));
    if (selectedLog && selectedLog.id === log.id) {
      setSelectedLog(prev => ({ ...prev, status: 'TERMINATED' }));
    }
    setActionSuccessNotice(`Revocation command broadcast: Operator session "${log.operator}" killed and node isolated.`);
  };

  // Export audit dump
  const handleExportCSV = () => {
    const headers = 'Log ID,Timestamp,Severity,Category,Hotel Name,Property Code,Terminal ID,Operator,IP Address,Action Summary,Status\n';
    const rows = filteredLogs.map(l => 
      `"${l.id}","${l.timestamp}","${l.severity}","${l.category}","${l.hotelName}","${l.propertyCode}","${l.terminalId}","${l.operator}","${l.clientIp}","${l.actionSummary.replace(/"/g, '""')}","${l.status}"`
    ).join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `moliaan_audit_log_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setActionSuccessNotice('Audit log CSV report exported successfully.');
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12 animate-in fade-in duration-150">
      
      {/* Toast Notification */}
      {actionSuccessNotice && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 bg-emerald-950/90 text-emerald-300 border border-emerald-500/40 px-4 py-3 rounded-xl shadow-2xl backdrop-blur-md text-xs font-semibold animate-in slide-in-from-bottom duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{actionSuccessNotice}</span>
        </div>
      )}

      {/* Top Banner / Header Area */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-xl backdrop-blur-md">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-center justify-center shrink-0">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl font-black text-white tracking-tight">System & Terminal Audit Logs</h1>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-red-500/20 text-red-400 border border-red-500/30">
                SECURE TIER-4
              </span>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                SHA-256 IMMUTABLE
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1 font-medium">
              Live cryptographically verified telemetry across front desks, kitchen KOT displays, financial overrides, and root access attempts.
            </p>
          </div>
        </div>

        {/* Live Stream Switcher & Global Export */}
        <div className="flex items-center gap-3 self-start md:self-auto">
          {/* Live Stream Toggle */}
          <button
            onClick={() => setIsLiveStreaming(!isLiveStreaming)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-medium transition-all ${
              isLiveStreaming 
                ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300' 
                : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            <span className="relative flex h-2 w-2">
              {isLiveStreaming && (
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              )}
              <span className={`relative inline-flex rounded-full h-2 w-2 ${isLiveStreaming ? 'bg-emerald-500' : 'bg-slate-500'}`}></span>
            </span>
            <span>{isLiveStreaming ? `Live Feed (${streamTimer}s)` : 'Stream Paused'}</span>
          </button>

          {/* Export CSV */}
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* 4 Security Telemetry KPIs Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* KPI 1: Total System Events Today */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 shadow-lg backdrop-blur-md relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Events Today</span>
            <div className="w-8 h-8 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center">
              <Activity className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-white tracking-tight">{kpis.totalEvents}</div>
            <div className="flex items-center gap-1.5 mt-1 text-[11px] text-slate-400 font-medium">
              <span className="text-emerald-400 font-bold flex items-center">+12.4%</span>
              <span>vs 24h rolling baseline</span>
            </div>
          </div>
        </div>

        {/* KPI 2: Failed Security Attempts */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 shadow-lg backdrop-blur-md relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Failed Auth & PINs</span>
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center">
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-amber-400 tracking-tight">14 Events</div>
            <div className="flex items-center gap-1.5 mt-1 text-[11px] text-slate-400 font-medium">
              <span className="text-amber-400 font-bold">3 IP drops</span>
              <span>auto-quarantined by WAF</span>
            </div>
          </div>
        </div>

        {/* KPI 3: High-Risk Security Alerts */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 shadow-lg backdrop-blur-md relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Critical Flagged</span>
            <div className="w-8 h-8 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-center justify-center">
              <AlertOctagon className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-red-400 tracking-tight">{kpis.criticalCount} Critical</div>
            <div className="flex items-center gap-1.5 mt-1 text-[11px] text-slate-400 font-medium">
              <span className="text-red-400 font-bold">Action Required:</span>
              <span>1 unverified void</span>
            </div>
          </div>
        </div>

        {/* KPI 4: Active Connected Terminals */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 shadow-lg backdrop-blur-md relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Connected Nodes</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <Terminal className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-white tracking-tight">{kpis.activeNodes} Active</div>
            <div className="flex items-center gap-1.5 mt-1 text-[11px] text-slate-400 font-medium">
              <span className="text-emerald-400 font-bold">99.98%</span>
              <span>heartbeat sync rate</span>
            </div>
          </div>
        </div>

      </div>

      {/* Filter Chips & Instant Search Bar */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 shadow-lg backdrop-blur-md space-y-4">
        
        {/* Top Filter Row: Category Chips */}
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-1">Views:</span>
            
            <button
              onClick={() => setActiveCategoryFilter('ALL')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                activeCategoryFilter === 'ALL'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                  : 'bg-slate-800/80 text-slate-400 hover:text-slate-200 border border-slate-700/60'
              }`}
            >
              All Logs ({logs.length})
            </button>

            <button
              onClick={() => setActiveCategoryFilter('CRITICAL')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                activeCategoryFilter === 'CRITICAL'
                  ? 'bg-red-600 text-white shadow-md shadow-red-500/20'
                  : 'bg-slate-800/80 text-red-400/90 hover:text-red-300 border border-red-500/20'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse"></span>
              High Risk / Breaches ({logs.filter(l => l.severity === 'CRITICAL').length})
            </button>

            <button
              onClick={() => setActiveCategoryFilter('FAILED_AUTH')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                activeCategoryFilter === 'FAILED_AUTH'
                  ? 'bg-amber-600 text-white shadow-md shadow-amber-500/20'
                  : 'bg-slate-800/80 text-amber-400/90 hover:text-amber-300 border border-amber-500/20'
              }`}
            >
              Failed Auth & PINs ({logs.filter(l => l.category === 'AUTH_BREACH' || l.category === 'FAILED_AUTH').length})
            </button>

            <button
              onClick={() => setActiveCategoryFilter('FINANCIAL')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                activeCategoryFilter === 'FINANCIAL'
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-500/20'
                  : 'bg-slate-800/80 text-purple-400/90 hover:text-purple-300 border border-purple-500/20'
              }`}
            >
              Financial Voids ({logs.filter(l => l.category === 'FINANCIAL').length})
            </button>

            <button
              onClick={() => setActiveCategoryFilter('TERMINAL')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                activeCategoryFilter === 'TERMINAL'
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-500/20'
                  : 'bg-slate-800/80 text-emerald-400/90 hover:text-emerald-300 border border-emerald-500/20'
              }`}
            >
              Terminal Activity ({logs.filter(l => l.category === 'TERMINAL_ALERT' || l.category === 'ROLE_CHANGE').length})
            </button>
          </div>

          {/* Severity Dropdown */}
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400 font-medium">Severity:</span>
            <select
              value={activeSeverityFilter}
              onChange={(e) => setActiveSeverityFilter(e.target.value)}
              className="bg-slate-950 border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
            >
              <option value="ALL">All Severities</option>
              <option value="CRITICAL">Critical Only</option>
              <option value="WARNING">Warning Only</option>
              <option value="INFO">Informational Only</option>
            </select>
          </div>
        </div>

        {/* Bottom Search Bar */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Event ID, Hotel Name, Property Code, Operator, Client IP, or Action Keyword..."
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-24 py-2.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 text-xs px-1.5 py-0.5 rounded bg-slate-800"
            >
              Clear
            </button>
          )}
        </div>

      </div>

      {/* Main Responsive Data Table */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl shadow-xl overflow-hidden backdrop-blur-md">
        
        {/* Table Title Bar */}
        <div className="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between flex-wrap gap-2 bg-slate-950/40">
          <div className="flex items-center gap-2">
            <Radio className="w-4 h-4 text-blue-400" />
            <h2 className="text-xs font-bold text-white uppercase tracking-wider">
              Cryptographic Audit Stream
            </h2>
            <span className="text-[11px] text-slate-500 font-mono">
              ({filteredLogs.length} events logged)
            </span>
          </div>

          <div className="flex items-center gap-3 text-[11px] text-slate-400 font-medium">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-red-400"></span> CRITICAL
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-400"></span> WARNING
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-blue-400"></span> INFO
            </span>
          </div>
        </div>

        {/* Fluid Responsive Table Scroll Container */}
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left text-xs border-collapse min-w-[1020px]">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/70 text-slate-400 font-bold uppercase tracking-wider text-[11px]">
                <th className="py-3.5 px-4">Event ID & Time</th>
                <th className="py-3.5 px-3">Severity</th>
                <th className="py-3.5 px-3">Hotel & Node</th>
                <th className="py-3.5 px-3">Operator / Actor</th>
                <th className="py-3.5 px-4 min-w-[320px]">Action & Audit Detail</th>
                <th className="py-3.5 px-3">Client IP & Loc</th>
                <th className="py-3.5 px-4 text-right">Telemetry</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 font-sans">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500">
                    <ShieldAlert className="w-10 h-10 mx-auto mb-2 text-slate-600" />
                    <p className="font-semibold text-slate-400">No matching audit events found.</p>
                    <p className="text-xs text-slate-500 mt-1">Try relaxing search parameters or category filter chips.</p>
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => {
                  const isCritical = log.severity === 'CRITICAL';
                  const isWarning = log.severity === 'WARNING';
                  const isInfo = log.severity === 'INFO';

                  return (
                    <tr 
                      key={log.id} 
                      className={`hover:bg-slate-800/40 transition-colors ${
                        isCritical ? 'bg-red-950/10' : ''
                      }`}
                    >
                      {/* 1. Event ID & Timestamp */}
                      <td className="py-3.5 px-4 align-top">
                        <div className="font-mono font-bold text-white text-xs flex items-center gap-1.5">
                          {log.id}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5 font-medium flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-500" />
                          <span>{log.relativeTime}</span>
                        </div>
                        <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                          {log.timestamp}
                        </div>
                      </td>

                      {/* 2. Severity Badge */}
                      <td className="py-3.5 px-3 align-top">
                        {isCritical && (
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-red-500/15 text-red-400 border border-red-500/30">
                            <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-ping"></span>
                            CRITICAL
                          </span>
                        )}
                        {isWarning && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30">
                            <AlertTriangle className="w-2.5 h-2.5" />
                            WARNING
                          </span>
                        )}
                        {isInfo && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-blue-500/15 text-blue-400 border border-blue-500/30">
                            INFO
                          </span>
                        )}

                        <div className="text-[10px] text-slate-400 font-mono mt-1 font-semibold">
                          {log.category}
                        </div>
                      </td>

                      {/* 3. Hotel Property & Node */}
                      <td className="py-3.5 px-3 align-top">
                        <div className="font-semibold text-slate-200 hover:text-blue-400 transition-colors">
                          {log.hotelName}
                        </div>
                        <div className="flex items-center gap-1 mt-0.5">
                          <span className="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded bg-slate-800 text-slate-400 border border-slate-700/80">
                            {log.propertyCode}
                          </span>
                          <span className="text-[10px] font-mono text-slate-400">
                            {log.terminalId}
                          </span>
                        </div>
                        <div className="text-[10px] text-slate-500 truncate max-w-[140px] mt-0.5">
                          {log.terminalType}
                        </div>
                      </td>

                      {/* 4. Operator / Actor */}
                      <td className="py-3.5 px-3 align-top">
                        <div className="font-semibold text-slate-200">
                          {log.operator}
                        </div>
                        <div className="text-[10px] font-mono font-bold text-slate-400 mt-0.5">
                          {log.role}
                        </div>
                        <div className="mt-1">
                          {log.status === 'FLAGGED' && (
                            <span className="text-[9px] font-mono font-bold px-1.5 py-0.2 rounded bg-red-500/20 text-red-300 border border-red-500/40">
                              FLAGGED
                            </span>
                          )}
                          {log.status === 'AUTO_BLOCKED' && (
                            <span className="text-[9px] font-mono font-bold px-1.5 py-0.2 rounded bg-rose-500/20 text-rose-300 border border-rose-500/40">
                              BLOCKED
                            </span>
                          )}
                          {log.status === 'UNDER_REVIEW' && (
                            <span className="text-[9px] font-mono font-bold px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40">
                              UNDER REVIEW
                            </span>
                          )}
                          {log.status === 'ACKNOWLEDGED' && (
                            <span className="text-[9px] font-mono font-bold px-1.5 py-0.2 rounded bg-slate-800 text-slate-300 border border-slate-700">
                              REVIEWED
                            </span>
                          )}
                          {log.status === 'VERIFIED' && (
                            <span className="text-[9px] font-mono font-bold px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                              VERIFIED
                            </span>
                          )}
                          {log.status === 'TERMINATED' && (
                            <span className="text-[9px] font-mono font-bold px-1.5 py-0.2 rounded bg-slate-900 text-rose-400 border border-rose-500/30">
                              TERMINATED
                            </span>
                          )}
                        </div>
                      </td>

                      {/* 5. Action Summary */}
                      <td className="py-3.5 px-4 align-top">
                        <p className="text-xs text-slate-300 font-medium leading-relaxed">
                          {log.actionSummary}
                        </p>
                        {log.metadata && log.metadata.invoiceId && (
                          <div className="mt-1.5 flex items-center gap-2 flex-wrap">
                            <span className="text-[10px] font-mono bg-red-950/50 text-red-300 px-2 py-0.5 rounded border border-red-500/30">
                              Invoice: {log.metadata.invoiceId} (Void Impact: {log.metadata.drawerBalanceImpact})
                            </span>
                            {log.metadata.supervisorPinBypassed && (
                              <span className="text-[10px] font-mono bg-amber-950/50 text-amber-300 px-2 py-0.5 rounded border border-amber-500/30">
                                Supervisor Override Skipped
                              </span>
                            )}
                          </div>
                        )}
                        {log.metadata && log.metadata.attackVector && (
                          <div className="mt-1.5 flex items-center gap-2">
                            <span className="text-[10px] font-mono bg-rose-950/50 text-rose-300 px-2 py-0.5 rounded border border-rose-500/30">
                              WAF Rule: {log.metadata.wafRuleTriggered} ({log.metadata.attemptCount} attempts)
                            </span>
                          </div>
                        )}
                      </td>

                      {/* 6. Client IP & Location */}
                      <td className="py-3.5 px-3 align-top font-mono">
                        <div className="font-bold text-slate-200 text-xs">
                          {log.clientIp}
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5 font-sans">
                          {log.location}
                        </div>
                        <div className="text-[10px] text-slate-500 mt-0.5 font-mono">
                          MAC: {log.macAddress}
                        </div>
                      </td>

                      {/* 7. Action / Inspect Button */}
                      <td className="py-3.5 px-4 align-top text-right">
                        <button
                          onClick={() => setSelectedLog(log)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-blue-600/10 hover:bg-blue-600 text-blue-400 hover:text-white border border-blue-500/30 text-xs font-semibold transition-all shadow-sm"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Inspect</span>
                        </button>
                      </td>

                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Audit Assurance */}
        <div className="px-5 py-3 border-t border-slate-800 bg-slate-950/60 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <Lock className="w-3.5 h-3.5 text-emerald-400" />
            <span className="font-medium text-slate-300">
              Zero-Trust Audit Log Engine: All events cryptographically stamped with SHA-256 HMAC.
            </span>
          </div>
          <span className="font-mono text-[11px] text-slate-500">
            Cluster Retention: 365 Days Rolling (PCI-DSS & ISO-27001 Compliant)
          </span>
        </div>

      </div>

      {/* Drill-Down Audit Detail Modal */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150">
            
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-800 bg-slate-950 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs ${
                  selectedLog.severity === 'CRITICAL' 
                    ? 'bg-red-500/20 text-red-400 border border-red-500/30' 
                    : selectedLog.severity === 'WARNING'
                    ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                    : 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                }`}>
                  <FileCode className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-white tracking-tight">
                      Security Audit Detail: {selectedLog.id}
                    </h3>
                    <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                      selectedLog.severity === 'CRITICAL' 
                        ? 'bg-red-500/20 text-red-400 border border-red-500/30' 
                        : selectedLog.severity === 'WARNING'
                        ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                        : 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                    }`}>
                      {selectedLog.severity}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 font-medium mt-0.5">
                    Recorded {selectedLog.timestamp} ({selectedLog.relativeTime})
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSelectedLog(null)}
                className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body: Scrollable Diagnostics */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              
              {/* Incident Description Strip */}
              <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Event Synopsis
                </span>
                <p className="text-sm font-semibold text-white leading-relaxed">
                  {selectedLog.actionSummary}
                </p>
              </div>

              {/* 6 Diagnostic Identity Tiles */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                
                <div className="bg-slate-950/50 border border-slate-800/80 rounded-xl p-3">
                  <span className="text-[10px] font-mono text-slate-500 uppercase block">Hotel Merchant</span>
                  <div className="text-xs font-bold text-slate-200 mt-1">{selectedLog.hotelName}</div>
                  <div className="text-[11px] font-mono text-blue-400 mt-0.5">Code: {selectedLog.propertyCode}</div>
                </div>

                <div className="bg-slate-950/50 border border-slate-800/80 rounded-xl p-3">
                  <span className="text-[10px] font-mono text-slate-500 uppercase block">Terminal & Hardware</span>
                  <div className="text-xs font-bold text-slate-200 mt-1">{selectedLog.terminalId}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{selectedLog.terminalType}</div>
                </div>

                <div className="bg-slate-950/50 border border-slate-800/80 rounded-xl p-3">
                  <span className="text-[10px] font-mono text-slate-500 uppercase block">Actor & Role</span>
                  <div className="text-xs font-bold text-slate-200 mt-1">{selectedLog.operator}</div>
                  <div className="text-[11px] font-mono text-purple-400 mt-0.5">{selectedLog.role}</div>
                </div>

                <div className="bg-slate-950/50 border border-slate-800/80 rounded-xl p-3">
                  <span className="text-[10px] font-mono text-slate-500 uppercase block">Client Network IP</span>
                  <div className="text-xs font-mono font-bold text-emerald-400 mt-1">{selectedLog.clientIp}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{selectedLog.location}</div>
                </div>

                <div className="bg-slate-950/50 border border-slate-800/80 rounded-xl p-3">
                  <span className="text-[10px] font-mono text-slate-500 uppercase block">MAC & Hardware Fingerprint</span>
                  <div className="text-xs font-mono text-slate-300 mt-1">{selectedLog.macAddress}</div>
                  <div className="text-[11px] font-mono text-slate-500 mt-0.5">HW Layer 2 Validated</div>
                </div>

                <div className="bg-slate-950/50 border border-slate-800/80 rounded-xl p-3">
                  <span className="text-[10px] font-mono text-slate-500 uppercase block">Current Incident State</span>
                  <div className="mt-1">
                    <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-200 border border-slate-700">
                      {selectedLog.status}
                    </span>
                  </div>
                </div>

              </div>

              {/* Cryptographic SHA-256 Verification Bar */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[11px] font-mono font-bold text-slate-400 flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-blue-400" />
                    Cryptographic Signature (SHA-256 HMAC)
                  </span>
                  <button
                    onClick={() => handleCopy(selectedLog.tamperHash, 'hash')}
                    className="flex items-center gap-1 text-[11px] text-blue-400 hover:text-blue-300 font-mono transition-colors"
                  >
                    {copiedHash ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedHash ? 'Copied Hash' : 'Copy Hash'}</span>
                  </button>
                </div>
                <div className="bg-slate-900 border border-slate-800/80 rounded-lg p-2 font-mono text-[11px] text-slate-300 break-all select-all">
                  {selectedLog.tamperHash}
                </div>
              </div>

              {/* Client User Agent */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
                <span className="text-[11px] font-mono font-bold text-slate-400 block mb-1">
                  Client User-Agent & Environment
                </span>
                <div className="font-mono text-[11px] text-slate-300 bg-slate-900 p-2 rounded-lg border border-slate-800/80">
                  {selectedLog.userAgent}
                </div>
              </div>

              {/* Differential JSON Payload Viewer */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                    <Terminal className="w-3.5 h-3.5 text-emerald-400" />
                    Diagnostic Payload & Metadata Diff (JSON)
                  </span>
                  <button
                    onClick={() => handleCopy(JSON.stringify(selectedLog.metadata, null, 2), 'payload')}
                    className="flex items-center gap-1 text-xs text-slate-400 hover:text-white font-mono bg-slate-800 hover:bg-slate-700 px-2.5 py-1 rounded-lg transition-colors border border-slate-700"
                  >
                    {copiedPayload ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedPayload ? 'JSON Copied' : 'Copy JSON'}</span>
                  </button>
                </div>

                <pre className="bg-slate-900/90 border border-slate-800 text-emerald-400 font-mono text-[11px] p-4 rounded-xl overflow-x-auto max-h-56 leading-relaxed selection:bg-emerald-900 selection:text-white">
                  {JSON.stringify(selectedLog.metadata, null, 2)}
                </pre>
              </div>

            </div>

            {/* Modal Actions Footer */}
            <div className="px-6 py-4 border-t border-slate-800 bg-slate-950 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Audited by Moliaan Super Admin Root Cluster</span>
              </div>

              <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
                {selectedLog.status !== 'ACKNOWLEDGED' && selectedLog.status !== 'VERIFIED' && (
                  <button
                    onClick={() => handleAcknowledge(selectedLog.id)}
                    className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition-colors"
                  >
                    Acknowledge & Mark Reviewed
                  </button>
                )}

                {selectedLog.severity === 'CRITICAL' && selectedLog.status !== 'TERMINATED' && (
                  <button
                    onClick={() => handleQuarantine(selectedLog)}
                    className="px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-semibold shadow-md shadow-red-500/20 transition-all flex items-center gap-1.5"
                  >
                    <Flame className="w-3.5 h-3.5" />
                    <span>Quarantine Node & Kill Session</span>
                  </button>
                )}

                <button
                  onClick={() => setSelectedLog(null)}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors"
                >
                  Close
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
