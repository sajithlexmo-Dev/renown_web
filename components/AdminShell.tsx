'use client';

import {
  createContext,
  useContext,
  useState,
  ReactNode,
} from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Building2,
  Images,
  MessageSquareQuote,
  Inbox,
  ShieldCheck,
  Search,
  ExternalLink,
  LogOut,
  ChevronRight,
  Menu,
  X,
  Database,
  User,
  Settings,
  Users,
  SlidersHorizontal,
  Lock,
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { useSiteSettings } from '@/components/SiteSettingsProvider';
import {
  AdminPageKey,
  getFirstAllowedAdminPath,
  getPageKeyForAdminPath,
} from '@/lib/accessControlShared';

interface AdminSearchContextValue {
  searchQuery: string;
  setSearchQuery: (q: string) => void;
}

const AdminSearchContext = createContext<AdminSearchContextValue>({
  searchQuery: '',
  setSearchQuery: () => {},
});

export function useAdminSearch() {
  return useContext(AdminSearchContext);
}

interface NavItemConfig {
  href: string;
  label: string;
  pageKey: AdminPageKey;
  icon: React.ComponentType<{ className?: string }>;
  exact: boolean;
}

const MENU_ITEMS: NavItemConfig[] = [
  {
    href: '/admin',
    label: 'Dashboard',
    pageKey: 'dashboard',
    icon: LayoutDashboard,
    exact: true,
  },
  {
    href: '/admin/projects',
    label: 'Projects',
    pageKey: 'projects',
    icon: Building2,
    exact: false,
  },
  {
    href: '/admin/gallery',
    label: 'Our Gallery',
    pageKey: 'gallery',
    icon: Images,
    exact: false,
  },
  {
    href: '/admin/testimonials',
    label: 'Testimonials',
    pageKey: 'testimonials',
    icon: MessageSquareQuote,
    exact: false,
  },
];

const OPERATIONS_ITEMS: NavItemConfig[] = [
  {
    href: '/admin/enquiries',
    label: 'Enquiries',
    pageKey: 'enquiries',
    icon: Inbox,
    exact: false,
  },
  {
    href: '/admin/security',
    label: 'Portal Security',
    pageKey: 'security',
    icon: ShieldCheck,
    exact: false,
  },
  {
    href: '/admin/settings',
    label: 'Settings',
    pageKey: 'settings',
    icon: Settings,
    exact: false,
  },
];

const ADMINISTRATION_ITEMS: NavItemConfig[] = [
  {
    href: '/admin/users',
    label: 'User Accounts',
    pageKey: 'users',
    icon: Users,
    exact: false,
  },
  {
    href: '/admin/access-control',
    label: 'Access Control',
    pageKey: 'accessControl',
    icon: SlidersHorizontal,
    exact: false,
  },
];

export default function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { username, role, pageAccess, storageMode, canAccessPage, logout } =
    useAuth();
  const { settings } = useSiteSettings();
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const visibleMenuItems = MENU_ITEMS.filter((item) =>
    canAccessPage(item.pageKey)
  );
  const visibleOperationsItems = OPERATIONS_ITEMS.filter((item) =>
    canAccessPage(item.pageKey)
  );
  const visibleAdminItems = ADMINISTRATION_ITEMS.filter((item) =>
    canAccessPage(item.pageKey)
  );

  const currentPageKey = getPageKeyForAdminPath(pathname);
  const hasCurrentPageAccess = canAccessPage(currentPageKey);
  const firstAllowedHref = getFirstAllowedAdminPath(role, pageAccess);

  const handleLogout = async () => {
    await logout();
    router.push('/');
  };

  const renderNavLink = (item: NavItemConfig) => {
    const Icon = item.icon;
    const isActive = item.exact
      ? pathname === item.href
      : pathname?.startsWith(item.href);

    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={() => {
          setMobileNavOpen(false);
          setSearchQuery('');
        }}
        className={`flex items-center justify-between px-4 py-2.5 rounded-lg text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 ${
          isActive
            ? 'bg-[#242849] text-white'
            : 'text-[#8B8CA8] hover:text-white hover:bg-white/5'
        }`}
      >
        <span className="flex items-center gap-3 min-w-0">
          <Icon
            className={`w-4 h-4 shrink-0 ${
              isActive ? 'text-[#5969FF]' : 'text-[#6E708E]'
            }`}
          />
          <span className="truncate">{item.label}</span>
        </span>
        <ChevronRight
          className={`w-3.5 h-3.5 shrink-0 ${
            isActive ? 'text-white/80' : 'text-[#545672]'
          }`}
        />
      </Link>
    );
  };

  return (
    <AdminSearchContext.Provider value={{ searchQuery, setSearchQuery }}>
      <div className="min-h-screen bg-[#EFEFF6] text-[#2E3148] flex flex-col">
        {/* Top White Header Bar */}
        <header className="sticky top-0 z-40 h-16 bg-white border-b border-[#E6E6F2] flex items-center justify-between">
          {/* Left Brand Block matching Sidebar width on Desktop */}
          <div className="flex items-center gap-3 px-5 lg:w-[250px] lg:border-r lg:border-[#E6E6F2] h-full shrink-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-label="Toggle admin sidebar"
              className="lg:hidden p-2 -ml-2 rounded-lg text-[#2E3148] hover:bg-[#EFEFF6] cursor-pointer"
            >
              {mobileNavOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>

            <Link
              href={firstAllowedHref || '/admin'}
              className="flex items-center gap-2.5 whitespace-nowrap shrink-0"
            >
              {settings.logoUrl ? (
                <img
                  src={settings.logoUrl}
                  alt={settings.siteName}
                  referrerPolicy="no-referrer"
                  className="h-9 w-auto object-contain"
                />
              ) : (
                <span className="text-xl font-extrabold tracking-tight text-[#7D141B]">
                  RENOWN
                </span>
              )}
            </Link>
          </div>

          {/* Right Header Controls */}
          <div className="flex-1 flex items-center justify-between gap-4 px-5 lg:px-7">
            <div className="relative flex-1 max-w-xs hidden sm:block">
              <Search className="w-4 h-4 text-[#9A9BB3] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search..."
                aria-label="Search current admin page"
                className="w-full pl-9 pr-3 py-1.5 text-sm bg-white border border-[#E0E0EC] rounded-md text-[#2E3148] placeholder-[#9A9BB3] focus:outline-none focus:border-[#5969FF] transition-colors"
              />
            </div>

            <div className="flex items-center gap-3 ml-auto">
              <span
                className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border ${
                  storageMode === 'supabase'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-amber-50 text-amber-800 border-amber-200'
                }`}
              >
                <Database className="w-3.5 h-3.5" />
                <span>
                  {storageMode === 'supabase' ? 'Supabase' : 'Local DB'}
                </span>
              </span>

              <Link
                href="/"
                title="View Live Website"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#4B4F6B] hover:text-[#5969FF] bg-[#F7F7FC] hover:bg-[#EFEFF9] border border-[#E6E6F2] rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Live Site</span>
              </Link>

              <div className="h-5 w-px bg-[#E6E6F2]" aria-hidden="true" />

              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#5969FF]/12 text-[#5969FF] flex items-center justify-center shrink-0">
                  <User className="w-4 h-4" />
                </div>
                <div className="hidden sm:flex items-center gap-1.5 text-xs whitespace-nowrap">
                  <span className="font-semibold text-[#2E3148]">
                    {username || 'Admin'}
                  </span>
                  <span className="text-[#9A9BB3]" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-[#6B6E8A] font-medium">
                    {role === 'user' ? 'User' : 'Admin'}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                title="Sign Out"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#6B6E8A] hover:text-rose-600 rounded-md hover:bg-rose-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Sign Out</span>
              </button>
            </div>
          </div>
        </header>

        {/* Main Workspace Body */}
        <div className="flex-1 flex relative">
          {mobileNavOpen && (
            <div
              onClick={() => setMobileNavOpen(false)}
              className="fixed inset-0 top-16 z-30 bg-black/40 lg:hidden"
            />
          )}

          {/* Left Dark Sidebar */}
          <aside
            className={`fixed lg:sticky top-16 left-0 z-30 h-[calc(100vh-4rem)] w-[250px] bg-[#0E0C28] text-[#8B8CA8] flex flex-col justify-between py-6 px-3.5 shrink-0 transition-transform duration-200 overflow-y-auto ${
              mobileNavOpen
                ? 'translate-x-0'
                : '-translate-x-full lg:translate-x-0'
            }`}
          >
            <div className="space-y-6">
              {visibleMenuItems.length > 0 && (
                <div className="space-y-1.5">
                  <p className="px-4 text-[11px] font-bold uppercase tracking-wider text-[#626482] mb-2">
                    Menu
                  </p>
                  <nav aria-label="Admin Primary Navigation" className="space-y-1">
                    {visibleMenuItems.map(renderNavLink)}
                  </nav>
                </div>
              )}

              {visibleOperationsItems.length > 0 && (
                <div className="space-y-1.5">
                  <p className="px-4 text-[11px] font-bold uppercase tracking-wider text-[#626482] mb-2">
                    Studio Data
                  </p>
                  <nav
                    aria-label="Admin Operations Navigation"
                    className="space-y-1"
                  >
                    {visibleOperationsItems.map(renderNavLink)}
                  </nav>
                </div>
              )}

              {visibleAdminItems.length > 0 && (
                <div className="space-y-1.5">
                  <p className="px-4 text-[11px] font-bold uppercase tracking-wider text-[#626482] mb-2">
                    Administration
                  </p>
                  <nav
                    aria-label="User and Access Navigation"
                    className="space-y-1"
                  >
                    {visibleAdminItems.map(renderNavLink)}
                  </nav>
                </div>
              )}
            </div>

            {/* Bottom Sidebar Actions */}
            <div className="pt-6 border-t border-white/10 space-y-1">
              <Link
                href="/"
                className="flex items-center justify-between px-4 py-2.5 rounded-lg text-[13px] font-medium text-[#8B8CA8] hover:text-white hover:bg-white/5 transition-colors"
              >
                <span className="flex items-center gap-3">
                  <ExternalLink className="w-4 h-4 text-[#6E708E]" />
                  <span>Back to Website</span>
                </span>
                <ChevronRight className="w-3.5 h-3.5 text-[#545672]" />
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center justify-between px-4 py-2.5 rounded-lg text-[13px] font-medium text-[#8B8CA8] hover:text-rose-300 hover:bg-white/5 transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-3">
                  <LogOut className="w-4 h-4 text-[#6E708E]" />
                  <span>Sign Out</span>
                </span>
                <ChevronRight className="w-3.5 h-3.5 text-[#545672]" />
              </button>
            </div>
          </aside>

          {/* Right Main Content Viewport */}
          <main className="flex-1 min-w-0 p-5 sm:p-7">
            <div className="max-w-[1280px] mx-auto">
              {hasCurrentPageAccess ? (
                children
              ) : (
                <div className="bg-white rounded-xl border border-[#E6E6F2] p-10 text-center max-w-lg mx-auto my-10 space-y-4 shadow-[0_1px_3px_rgba(18,22,40,0.04)]">
                  <div className="w-12 h-12 rounded-full bg-[#7D141B]/10 text-[#7D141B] flex items-center justify-center mx-auto">
                    <Lock className="w-5 h-5" />
                  </div>
                  <div className="space-y-1.5">
                    <h1 className="text-lg font-bold text-[#2E3148]">
                      Access Restricted
                    </h1>
                    <p className="text-xs text-[#6B6E8A] leading-relaxed">
                      Your account does not currently have permission to view
                      this page. Contact an Administrator to enable access in
                      Access Control.
                    </p>
                  </div>
                  <div className="pt-2 flex items-center justify-center gap-3">
                    {firstAllowedHref ? (
                      <Link
                        href={firstAllowedHref}
                        className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#5969FF] hover:bg-[#4756E6] rounded-lg transition-colors whitespace-nowrap"
                      >
                        <span>Go to Available Page</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    ) : (
                      <Link
                        href="/"
                        className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#7D141B] hover:bg-[#5E0F14] rounded-lg transition-colors whitespace-nowrap"
                      >
                        <span>Return to Website</span>
                      </Link>
                    )}
                  </div>
                </div>
              )}
            </div>
          </main>
        </div>
      </div>
    </AdminSearchContext.Provider>
  );
}
