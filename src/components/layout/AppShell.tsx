import React, { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  BookOpen,
  Briefcase,
  Compass,
  FileText,
  Home,
  LineChart,
  Menu,
  Moon,
  Plus,
  Search,
  Settings,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/Primitives';
import { QuickAddModal } from '@/components/QuickAddModal';
import { ApplicationDrawer } from '@/components/ApplicationDrawer';
import { ToastContainer } from '@/components/ToastContainer';
import { cn } from '@/lib/utils';
import { useAppStore } from '@/store/useAppStore';

const PRIMARY_NAV = [
  { to: '/', label: 'Today', icon: Home },
  { to: '/tracker', label: 'Tracker', icon: Briefcase },
  { to: '/match', label: 'AI Match', icon: Sparkles },
  { to: '/prep', label: 'Interview Prep', icon: BookOpen },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/reminders', label: 'Reminders', icon: Bell },
  { to: '/settings', label: 'Settings', icon: Settings },
];

const PRODUCT_NAV = [
  { to: '/product', label: 'Product Docs', icon: FileText },
  { to: '/product/metrics', label: 'Live PM Metrics', icon: LineChart },
  { to: '/onboarding', label: 'Onboarding Flow', icon: Compass },
];

export function AppShell({
  children,
  searchQuery,
  onSearchChange,
}: {
  children: React.ReactNode;
  searchQuery: string;
  onSearchChange: (q: string) => void;
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useAppStore((s) => s.theme);
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const setQuickAddOpen = useAppStore((s) => s.setQuickAddOpen);
  const reminders = useAppStore((s) => s.reminders);
  const profile = useAppStore((s) => s.profile);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const pendingGRef = useRef<number>(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const pendingRemindersCount = reminders.filter((r) => r.status === 'pending').length;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (isTyping || e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === '/') {
        e.preventDefault();
        searchInputRef.current?.focus();
        return;
      }

      if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        setQuickAddOpen(true);
        return;
      }

      if (e.key === 'g' || e.key === 'G') {
        pendingGRef.current = Date.now();
        return;
      }

      if ((e.key === 'd' || e.key === 'D') && Date.now() - pendingGRef.current < 900) {
        e.preventDefault();
        pendingGRef.current = 0;
        navigate('/');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [navigate, setQuickAddOpen]);

  const hasPagePrimary =
    location.pathname === '/match' || location.pathname === '/onboarding';

  return (
    <div className="min-h-screen flex bg-[var(--bg)] text-[var(--text)]">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-60 md:flex-col md:fixed md:inset-y-0 border-r border-[var(--border)] bg-[var(--surface)]">
        <div className="h-14 px-4 flex items-center justify-between border-b border-[var(--border)]">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="h-7 w-7 rounded-[8px] bg-[var(--accent)] text-white flex items-center justify-center font-semibold text-xs">
              PT
            </div>
            <div>
              <div className="text-sm font-semibold leading-tight tracking-tight">PlaceTrack</div>
              <div className="text-[11px] text-[var(--text-muted)] leading-tight">
                {profile.gradYear} Placement Hub
              </div>
            </div>
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-6 overflow-y-auto" aria-label="Primary navigation">
          <div className="space-y-0.5">
            {PRIMARY_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center justify-between rounded-[8px] px-2.5 py-2 text-[13px] font-medium transition-colors',
                      isActive
                        ? 'bg-[var(--accent-subtle)] text-[var(--accent)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text)] hover:bg-[var(--surface-subtle)]'
                    )
                  }
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 shrink-0" />
                    {item.label}
                  </span>
                  {item.to === '/reminders' && pendingRemindersCount > 0 && (
                    <span className="text-[11px] tabular-nums rounded-full bg-[var(--surface-subtle)] px-1.5 py-0.5 text-[var(--text-secondary)]">
                      {pendingRemindersCount}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </div>

          <div className="space-y-1">
            <div className="px-2.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              PM Case Study
            </div>
            <div className="space-y-0.5">
              {PRODUCT_NAV.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-2.5 rounded-[8px] px-2.5 py-2 text-[13px] font-medium transition-colors',
                        isActive
                          ? 'bg-[var(--accent-subtle)] text-[var(--accent)]'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text)] hover:bg-[var(--surface-subtle)]'
                      )
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    {item.label}
                  </NavLink>
                );
              })}
            </div>
          </div>
        </nav>

        <div className="p-3 border-t border-[var(--border)] space-y-2">
          <div className="rounded-[8px] bg-[var(--surface-subtle)] px-3 py-2 text-[11px] text-[var(--text-secondary)] space-y-1">
            <div className="flex items-center justify-between">
              <span>Quick Add</span>
              <kbd className="rounded border border-[var(--border)] bg-[var(--surface)] px-1.5 py-0.5 text-[10px] font-mono">
                N
              </kbd>
            </div>
            <div className="flex items-center justify-between">
              <span>Search</span>
              <kbd className="rounded border border-[var(--border)] bg-[var(--surface)] px-1.5 py-0.5 text-[10px] font-mono">
                /
              </kbd>
            </div>
            <div className="flex items-center justify-between">
              <span>Go to Today</span>
              <kbd className="rounded border border-[var(--border)] bg-[var(--surface)] px-1.5 py-0.5 text-[10px] font-mono">
                G D
              </kbd>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 md:pl-60 flex flex-col min-w-0 pb-20 md:pb-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-14 border-b border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur-sm px-4 lg:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 flex-1 min-w-0 max-w-md">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden h-11 w-11 -ml-2 rounded-[8px] flex items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)] shrink-0"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="relative flex-1 min-w-0">
              <Search className="h-3.5 w-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="search"
                aria-label="Search applications"
                placeholder="Search company, role, skill... ( / )"
                value={searchQuery}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  if (e.target.value.trim() && location.pathname !== '/tracker') {
                    navigate('/tracker');
                  }
                }}
                className="w-full h-9 rounded-[8px] border border-[var(--border)] bg-[var(--surface-subtle)] pl-8 pr-3 text-[13px] text-[var(--text)] placeholder:text-[var(--text-muted)] focus:bg-[var(--surface)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            >
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </Button>
            <Button
              variant={hasPagePrimary ? 'outline' : 'primary'}
              size="sm"
              onClick={() => setQuickAddOpen(true)}
              className="whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Quick Add</span>
              <span className="sm:hidden">Add</span>
            </Button>
          </div>
        </header>

        <main className="flex-1 px-4 lg:px-8 py-6 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation (44px+ targets) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[var(--border)] bg-[var(--surface)] grid grid-cols-5 h-16 px-1"
      >
        {[
          { to: '/', label: 'Today', icon: Home },
          { to: '/tracker', label: 'Tracker', icon: Briefcase },
          { to: '/match', label: 'Match', icon: Sparkles },
          { to: '/prep', label: 'Prep', icon: BookOpen },
          { to: '/product', label: 'Product', icon: FileText },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                cn(
                  'flex flex-col items-center justify-center gap-0.5 min-h-[44px] text-[11px] font-medium rounded-md',
                  isActive ? 'text-[var(--accent)]' : 'text-[var(--text-secondary)]'
                )
              }
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <QuickAddModal />
      <ApplicationDrawer />
      <ToastContainer />

      {/* Mobile Full Navigation Sheet */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-[85vw] bg-[var(--surface)] border-r border-[var(--border)] h-full p-4 flex flex-col gap-4 overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
              <div className="flex items-center gap-2">
                <div className="h-7 w-7 rounded-[8px] bg-[var(--accent)] text-white flex items-center justify-center font-semibold text-xs">
                  PT
                </div>
                <span className="font-semibold text-sm">PlaceTrack</span>
              </div>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMobileMenuOpen(false)}
                className="h-10 w-10 flex items-center justify-center rounded-md text-[var(--text-muted)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-1">
              {[...PRIMARY_NAV, ...PRODUCT_NAV].map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/' || item.to === '/product'}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-2.5 rounded-[8px] px-3 py-2.5 min-h-[44px] text-[13px] font-medium',
                        isActive
                          ? 'bg-[var(--accent-subtle)] text-[var(--accent)]'
                          : 'text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)]'
                      )
                    }
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
