export type UserRole = 'admin' | 'user';

export type AdminPageKey =
  | 'dashboard'
  | 'projects'
  | 'gallery'
  | 'testimonials'
  | 'enquiries'
  | 'security'
  | 'settings'
  | 'users'
  | 'accessControl';

export type PageAccessMap = Record<AdminPageKey, boolean>;

export interface AdminPageDefinition {
  key: AdminPageKey;
  label: string;
  href: string;
  group: 'Menu' | 'Studio Data' | 'Administration';
  description: string;
  adminOnly?: boolean;
}

export const ADMIN_PAGE_DEFINITIONS: AdminPageDefinition[] = [
  {
    key: 'dashboard',
    label: 'Dashboard',
    href: '/admin',
    group: 'Menu',
    description: 'Studio overview metrics, rating summary, and recent enquiries.',
  },
  {
    key: 'projects',
    label: 'Projects',
    href: '/admin/projects',
    group: 'Menu',
    description: 'Create, edit, categorize, and delete showcase projects.',
  },
  {
    key: 'gallery',
    label: 'Our Gallery',
    href: '/admin/gallery',
    group: 'Menu',
    description: 'Manage architectural gallery images and gallery categories.',
  },
  {
    key: 'testimonials',
    label: 'Testimonials',
    href: '/admin/testimonials',
    group: 'Menu',
    description: 'Publish and moderate client reviews and star ratings.',
  },
  {
    key: 'enquiries',
    label: 'Enquiries',
    href: '/admin/enquiries',
    group: 'Studio Data',
    description: 'Review contact form submissions and auto-reply email settings.',
  },
  {
    key: 'security',
    label: 'Portal Security',
    href: '/admin/security',
    group: 'Studio Data',
    description: 'Manage the hidden login URL slug and review sign-in history.',
  },
  {
    key: 'settings',
    label: 'Settings',
    href: '/admin/settings',
    group: 'Studio Data',
    description: 'Update website title, logo, site icon, and browser favicon.',
  },
  {
    key: 'users',
    label: 'User Accounts',
    href: '/admin/users',
    group: 'Administration',
    description: 'View all users, add or edit accounts, assign roles, and toggle active status.',
  },
  {
    key: 'accessControl',
    label: 'Access Control',
    href: '/admin/access-control',
    group: 'Administration',
    description: 'Switch admin panel pages on or off for limited User accounts.',
    adminOnly: true,
  },
];

export const DEFAULT_USER_PAGE_ACCESS: PageAccessMap = {
  dashboard: true,
  projects: true,
  gallery: true,
  testimonials: true,
  enquiries: true,
  security: false,
  settings: false,
  users: false,
  accessControl: false,
};

export const FULL_ADMIN_PAGE_ACCESS: PageAccessMap = {
  dashboard: true,
  projects: true,
  gallery: true,
  testimonials: true,
  enquiries: true,
  security: true,
  settings: true,
  users: true,
  accessControl: true,
};

export function normalizePageAccess(
  raw?: Partial<Record<string, unknown>> | null
): PageAccessMap {
  const merged: PageAccessMap = { ...DEFAULT_USER_PAGE_ACCESS };
  if (!raw || typeof raw !== 'object') {
    return merged;
  }

  for (const def of ADMIN_PAGE_DEFINITIONS) {
    if (def.adminOnly) {
      merged[def.key] = false;
      continue;
    }
    const val = raw[def.key];
    if (typeof val === 'boolean') {
      merged[def.key] = val;
    }
  }
  merged.accessControl = false;
  return merged;
}

export function canRoleAccessPage(
  role: UserRole | null | undefined,
  pageAccess: PageAccessMap | null | undefined,
  pageKey: AdminPageKey
): boolean {
  if (role === 'admin') return true;
  if (role !== 'user') return false;
  if (pageKey === 'accessControl') return false;
  const resolved = pageAccess || DEFAULT_USER_PAGE_ACCESS;
  return Boolean(resolved[pageKey]);
}

export function getPageKeyForAdminPath(pathname: string | null | undefined): AdminPageKey {
  if (!pathname || pathname === '/admin' || pathname === '/admin/') {
    return 'dashboard';
  }
  if (pathname.startsWith('/admin/projects')) return 'projects';
  if (pathname.startsWith('/admin/gallery')) return 'gallery';
  if (pathname.startsWith('/admin/testimonials')) return 'testimonials';
  if (pathname.startsWith('/admin/enquiries')) return 'enquiries';
  if (pathname.startsWith('/admin/security')) return 'security';
  if (pathname.startsWith('/admin/settings')) return 'settings';
  if (pathname.startsWith('/admin/users')) return 'users';
  if (pathname.startsWith('/admin/access-control')) return 'accessControl';
  return 'dashboard';
}

export function getFirstAllowedAdminPath(
  role: UserRole | null | undefined,
  pageAccess: PageAccessMap | null | undefined
): string | null {
  if (role === 'admin') return '/admin';
  if (role !== 'user') return null;
  for (const def of ADMIN_PAGE_DEFINITIONS) {
    if (canRoleAccessPage(role, pageAccess, def.key)) {
      return def.href;
    }
  }
  return null;
}
