/**
 * Enterprise Role-Based Access Control (RBAC) Configuration
 * Defines multi-tenant merchant and staff authorization tiers.
 * Super Admin is hidden from standard client rosters and solely maps to /pench-central-console.
 */

export const USER_ROLES = {
  STAFF: 'STAFF',           // Tier 1: Front desk, Waiter, Chef, Housekeeper, Maintenance
  MANAGER: 'MANAGER',       // Tier 2: Shift supervisor, Front office manager, Operations
  OWNER: 'OWNER',           // Tier 3: Hotel Owner / Merchant / General Manager
  SUPER_ADMIN: 'SUPER_ADMIN'// Hidden Tier 4: Pench Central Platform Ops
};

// Route-level permission map defining exact access tiers
export const ROUTE_ACCESS_MAP = [
  // TIER 1: OPERATIONAL FLOOR STAFF ONLY (and higher tiers)
  { path: '/front-desk', roles: [USER_ROLES.STAFF, USER_ROLES.MANAGER, USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN], fallback: '/front-desk' },
  { path: '/restaurant-pos', roles: [USER_ROLES.STAFF, USER_ROLES.MANAGER, USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN], fallback: '/front-desk' },
  { path: '/kitchen-kot', roles: [USER_ROLES.STAFF, USER_ROLES.MANAGER, USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN], fallback: '/front-desk' },
  { path: '/recipes', roles: [USER_ROLES.STAFF, USER_ROLES.MANAGER, USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN], fallback: '/front-desk' },
  { path: '/housekeeping', roles: [USER_ROLES.STAFF, USER_ROLES.MANAGER, USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN], fallback: '/front-desk' },
  { path: '/maintenance', roles: [USER_ROLES.STAFF, USER_ROLES.MANAGER, USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN], fallback: '/front-desk' },

  // TIER 2: MANAGERS & SUPERVISORS (Manager, Owner, Super Admin)
  { path: '/dashboard', roles: [USER_ROLES.MANAGER, USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN], fallback: '/front-desk' },
  { path: '/bookings', roles: [USER_ROLES.MANAGER, USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN], fallback: '/front-desk' },
  { path: '/bookings/new', roles: [USER_ROLES.STAFF, USER_ROLES.MANAGER, USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN], fallback: '/front-desk' },
  { path: '/reservations', roles: [USER_ROLES.MANAGER, USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN], fallback: '/front-desk' },
  { path: '/new-reservation', roles: [USER_ROLES.STAFF, USER_ROLES.MANAGER, USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN], fallback: '/front-desk' },
  { path: '/corporate-booking', roles: [USER_ROLES.MANAGER, USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN], fallback: '/front-desk' },
  { path: '/rooms', roles: [USER_ROLES.MANAGER, USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN], fallback: '/front-desk' },
  { path: '/availability-search', roles: [USER_ROLES.MANAGER, USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN], fallback: '/front-desk' },
  { path: '/inventory', roles: [USER_ROLES.MANAGER, USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN], fallback: '/front-desk' },
  { path: '/demand-forecast', roles: [USER_ROLES.MANAGER, USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN], fallback: '/front-desk' },
  { path: '/purchase', roles: [USER_ROLES.MANAGER, USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN], fallback: '/front-desk' },
  { path: '/suppliers', roles: [USER_ROLES.MANAGER, USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN], fallback: '/front-desk' },
  { path: '/vendors', roles: [USER_ROLES.MANAGER, USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN], fallback: '/front-desk' },
  { path: '/purchase/add-supplier', roles: [USER_ROLES.MANAGER, USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN], fallback: '/front-desk' },
  { path: '/payments', roles: [USER_ROLES.MANAGER, USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN], fallback: '/dashboard' },
  { path: '/cash-drawer', roles: [USER_ROLES.MANAGER, USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN], fallback: '/dashboard' },

  // TIER 3: MERCHANT / HOTEL OWNER ONLY (Owner, Super Admin)
  { path: '/expenses', roles: [USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN], fallback: '/dashboard' },
  { path: '/reports', roles: [USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN], fallback: '/dashboard' },
  { path: '/staff', roles: [USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN], fallback: '/dashboard' },
  { path: '/staff-users', roles: [USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN], fallback: '/dashboard' },
  { path: '/settings', roles: [USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN], fallback: '/dashboard' },
  { path: '/settings/hotel-property', roles: [USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN, USER_ROLES.MANAGER], fallback: '/settings' },
  { path: '/settings/rooms', roles: [USER_ROLES.OWNER, USER_ROLES.SUPER_ADMIN, USER_ROLES.MANAGER], fallback: '/settings' },

  // HIDDEN SUPER-ADMIN CENTRAL ROUTE ONLY
  { path: '/pench-central-console', roles: [USER_ROLES.SUPER_ADMIN], fallback: '/dashboard' }
];

// Helper: Check path permission
export const checkPermission = (userRole, currentPath) => {
  if (!userRole) return false;
  if (userRole === USER_ROLES.SUPER_ADMIN) return true;
  
  // Specific check for hidden central console - only super admin allowed
  if (currentPath === '/pench-central-console' || currentPath.startsWith('/pench-central-console/')) {
    return userRole === USER_ROLES.SUPER_ADMIN;
  }

  // Owner has access to all standard merchant and operational hotel routes
  if (userRole === USER_ROLES.OWNER) return true;
  
  const rule = ROUTE_ACCESS_MAP.find(item => 
    currentPath === item.path || currentPath.startsWith(`${item.path}/`)
  );
  
  if (!rule) return true; // Default allow if unrestricted
  return rule.roles.includes(userRole);
};

// Helper: Get fallback path for unauthorized redirection
export const getFallbackPath = (currentPath, userRole) => {
  if (userRole === USER_ROLES.STAFF) {
    return '/front-desk';
  }
  return '/dashboard';
};

// Helper: Dynamic Role Title & Badge for UI display
export const getRoleDisplayInfo = (role) => {
  switch (role) {
    case USER_ROLES.STAFF:
      return {
        title: 'Front Desk Executive',
        badgeText: 'Front Desk Executive',
        badgeClass: 'bg-slate-100 text-slate-700 font-medium px-2 py-0.5 rounded text-[11px]'
      };
    case USER_ROLES.MANAGER:
      return {
        title: 'Operations Manager',
        badgeText: 'Operations Manager',
        badgeClass: 'bg-blue-50 text-blue-700 font-medium px-2 py-0.5 rounded text-[11px]'
      };
    case USER_ROLES.OWNER:
      return {
        title: 'General Manager / Owner',
        badgeText: 'General Manager / Owner',
        badgeClass: 'bg-emerald-50 text-emerald-700 font-medium px-2 py-0.5 rounded text-[11px]'
      };
    case USER_ROLES.SUPER_ADMIN:
      return {
        title: 'Central Platform Ops',
        badgeText: 'Central Platform Ops',
        badgeClass: 'bg-rose-50 text-rose-700 font-medium px-2 py-0.5 rounded text-[11px]'
      };
    default:
      return {
        title: 'Staff Member',
        badgeText: 'Staff Member',
        badgeClass: 'bg-slate-100 text-slate-700 font-medium px-2 py-0.5 rounded text-[11px]'
      };
  }
};

// Genuine client-facing roles (SUPER_ADMIN strictly excluded)
export const CLIENT_ROLES = [
  { value: USER_ROLES.STAFF, label: 'Staff / Operational Floor', title: 'Front Desk Executive' },
  { value: USER_ROLES.MANAGER, label: 'Manager / Operations Supervisor', title: 'Operations Manager' },
  { value: USER_ROLES.OWNER, label: 'Hotel Owner / Merchant', title: 'General Manager / Owner' }
];

// Helper: Normalize existing role strings to standardized USER_ROLES
export const normalizeRole = (role) => {
  if (!role) return USER_ROLES.OWNER;
  const upper = String(role).toUpperCase().replace(/[\s_-]+/g, '_');
  if (upper === 'STAFF' || upper.includes('CHEF') || upper.includes('WAITER') || upper.includes('HOUSEKEEPING')) {
    return USER_ROLES.STAFF;
  }
  if (upper === 'MANAGER' || upper.includes('FRONT_OFFICE') || upper.includes('SUPERVISOR')) {
    return USER_ROLES.MANAGER;
  }
  if (upper === 'SUPER_ADMIN') {
    return USER_ROLES.SUPER_ADMIN;
  }
  if (upper === 'OWNER' || upper.includes('MERCHANT') || upper.includes('GENERAL_MANAGER') || upper.includes('ADMIN')) {
    return USER_ROLES.OWNER;
  }
  if (Object.values(USER_ROLES).includes(role)) {
    return role;
  }
  return USER_ROLES.OWNER;
};

// Numeric security tier weights
export const ROLE_TIER_LEVELS = {
  [USER_ROLES.STAFF]: 1,
  [USER_ROLES.MANAGER]: 2,
  [USER_ROLES.OWNER]: 3,
  [USER_ROLES.SUPER_ADMIN]: 4,
};

// Security PIN passcodes for upward privilege elevation
export const SECURITY_PINS = {
  [USER_ROLES.MANAGER]: '2026', // Default Manager PIN
  [USER_ROLES.OWNER]: '8899',   // Default Master Owner Passcode
};

// Evaluator: Returns true only when switching upward to a higher security tier
export const requiresPinElevation = (currentRole, targetRole) => {
  const currentTier = ROLE_TIER_LEVELS[currentRole] || 1;
  const targetTier = ROLE_TIER_LEVELS[targetRole] || 1;
  return targetTier > currentTier;
};

// Validator: Verifies supplied PIN against target role requirements
export const verifyRolePin = (targetRole, pin) => {
  const required = SECURITY_PINS[targetRole];
  if (!required) return true; // No PIN required if not defined or downward
  return String(pin).trim() === required;
};

export default {
  USER_ROLES,
  ROLE_TIER_LEVELS,
  SECURITY_PINS,
  ROUTE_ACCESS_MAP,
  checkPermission,
  getFallbackPath,
  getRoleDisplayInfo,
  CLIENT_ROLES,
  normalizeRole,
  requiresPinElevation,
  verifyRolePin
};
