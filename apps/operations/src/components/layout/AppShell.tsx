"use client";

import {
  BarChart3,
  Bell,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  Compass,
  CreditCard,
  FileSpreadsheet,
  Globe,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Mountain,
  Receipt,
  Settings,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { useAuth } from "@/components/auth/AuthContext";
import { ThemeSwitcher } from "@/components/theme/ThemeContext";
import { apiFetch } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { NotificationItem, OpsUser, PaginatedResponse } from "@/types/operations";

const OWNER_STAFF_NAV = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Trips", href: "/trips", icon: Mountain },
  { label: "Batches", href: "/batches", icon: CalendarClock },
  { label: "Bookings", href: "/bookings", icon: FileSpreadsheet },
  { label: "Enquiries", href: "/enquiries", icon: MessageSquare },
  { label: "Customers", href: "/customers", icon: Users },
  { label: "Payments", href: "/payments", icon: CreditCard },
  { label: "Expenses", href: "/expenses", icon: Receipt },
  { label: "Trek Leaders", href: "/leaders", icon: Compass },
  { label: "Reports", href: "/reports", icon: BarChart3 },
  { label: "Website CMS", href: "/cms", icon: Globe },
];

const LEADER_NAV = [
  { label: "Leader Portal", href: "/leader", icon: Compass },
];

export function AppShell({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const { user, logout, loading } = useAuth();
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const loadNotifications = useCallback(async () => {
    if (!user) return;
    try {
      const res = await apiFetch<PaginatedResponse<NotificationItem>>(
        "/notifications/?page_size=10"
      );
      setNotifications(res.results);
    } catch {
      // ignore background poll errors
    }
  }, [user]);

  useEffect(() => {
    const id = setTimeout(() => {
      void loadNotifications();
    }, 0);
    return () => clearTimeout(id);
  }, [loadNotifications]);

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const markAllRead = async () => {
    try {
      await apiFetch("/notifications/mark_all_read/", { method: "POST" });
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    } catch {
      // ignore
    }
  };

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-charcoal text-ivory">
        <p className="font-mono text-xs tracking-widest text-gold uppercase">
          Loading Karwaan Operations…
        </p>
      </div>
    );
  }

  const navItems =
    user.role === "LEADER"
      ? LEADER_NAV
      : user.role === "OWNER"
        ? [...OWNER_STAFF_NAV, { label: "Settings & Roles", href: "/settings", icon: Settings }]
        : OWNER_STAFF_NAV;

  return (
    <div className="flex min-h-screen bg-charcoal text-ivory">
      <aside
        className={cn(
          "hidden shrink-0 border-r border-stone/15 transition-all duration-200 lg:block",
          collapsed ? "w-[72px]" : "w-64"
        )}
      >
        <SidebarBody
          user={user}
          navItems={navItems}
          pathname={pathname}
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed((c) => !c)}
          onCloseMobile={() => setMobileOpen(false)}
          onLogout={logout}
        />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-72 border-r border-stone/15">
            <SidebarBody
              mobile
              user={user}
              navItems={navItems}
              pathname={pathname}
              collapsed={collapsed}
              onToggleCollapse={() => setCollapsed((c) => !c)}
              onCloseMobile={() => setMobileOpen(false)}
              onLogout={logout}
            />
          </div>
          <div
            className="flex-1 bg-charcoal/80"
            onClick={() => setMobileOpen(false)}
          />
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col overflow-x-hidden">
        <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-stone/15 bg-charcoal/95 px-4 py-3.5 backdrop-blur-md sm:px-6">
          <div className="flex min-w-[200px] flex-1 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-stone/25 text-ivory lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate font-display text-2xl font-medium text-ivory sm:text-3xl">
                {title}
              </h1>
              {subtitle && (
                <p className="hidden truncate text-xs text-stone sm:block">{subtitle}</p>
              )}
            </div>
          </div>

          <div className="flex w-full flex-wrap items-center justify-between gap-2 sm:w-auto sm:justify-end sm:gap-3">
            {actions}

            <ThemeSwitcher compact />

            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                aria-label="Notifications"
                className="relative inline-flex h-10 w-10 items-center justify-center border border-stone/25 bg-surface text-ivory hover:border-gold hover:text-gold"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 inline-flex h-4 min-w-[16px] items-center justify-center bg-gold px-1 font-mono text-[9px] font-bold text-charcoal">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 border border-stone/25 bg-surface p-4 shadow-2xl">
                  <div className="flex items-center justify-between border-b border-stone/15 pb-2">
                    <span className="font-mono text-[10px] tracking-widest text-gold uppercase">
                      Notifications
                    </span>
                    <button
                      type="button"
                      onClick={markAllRead}
                      className="font-mono text-[10px] text-stone hover:text-ivory"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="mt-2 max-h-72 space-y-2 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="py-4 text-center text-xs text-stone">
                        No notifications yet.
                      </p>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          className={`border p-2.5 text-xs ${
                            n.is_read
                              ? "border-stone/10 bg-charcoal/40 text-stone"
                              : "border-gold/30 bg-forest/40 text-ivory"
                          }`}
                        >
                          <p className="font-semibold">{n.title}</p>
                          <p className="mt-0.5 text-[11px] opacity-85">{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

function SidebarBody({
  mobile = false,
  user,
  navItems,
  pathname,
  collapsed,
  onToggleCollapse,
  onCloseMobile,
  onLogout,
}: {
  mobile?: boolean;
  user: OpsUser;
  navItems: { label: string; href: string; icon: React.ComponentType<{ className?: string }> }[];
  pathname: string;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onCloseMobile: () => void;
  onLogout: () => void;
}) {
  return (
    <div className="flex h-full flex-col justify-between bg-[#14251d] text-[#f4f1e8]">
      <div>
        <div className="flex items-center justify-between border-b border-[#b9b5a8]/20 px-4 py-4">
          <Link
            href={user.role === "LEADER" ? "/leader" : "/dashboard"}
            className="flex items-center gap-2.5 overflow-hidden"
          >
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center border border-[#e7c943]/60 bg-[#111513] font-display text-lg text-[#e7c943]">
              K
            </span>
            {(!collapsed || mobile) && (
              <div className="leading-none">
                <span className="block font-display text-lg tracking-wider text-[#f4f1e8] uppercase">
                  Karwaan
                </span>
                <span className="block font-mono text-[9px] tracking-[0.26em] text-[#e7c943] uppercase">
                  Operations
                </span>
              </div>
            )}
          </Link>

          {!mobile ? (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Toggle sidebar"
              className="inline-flex h-8 w-8 items-center justify-center border border-[#b9b5a8]/25 text-[#b9b5a8] hover:border-[#e7c943] hover:text-[#e7c943]"
            >
              {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
            </button>
          ) : (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close sidebar"
              className="inline-flex h-9 w-9 items-center justify-center border border-[#b9b5a8]/25 text-[#f4f1e8]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <nav className="mt-3 space-y-1 px-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href ||
              (item.href !== "/dashboard" &&
                item.href !== "/leader" &&
                pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => mobile && onCloseMobile()}
                className={cn(
                  "flex min-h-[42px] items-center gap-3 px-3 py-2 text-xs font-medium tracking-wider uppercase transition-colors",
                  active
                    ? "border-l-2 border-[#e7c943] bg-[#111513]/75 text-[#e7c943]"
                    : "text-[#b9b5a8] hover:bg-[#111513]/45 hover:text-[#f4f1e8]"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {(!collapsed || mobile) && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-[#b9b5a8]/20 p-3">
        {(!collapsed || mobile) && (
          <div className="mb-2 border border-[#b9b5a8]/20 bg-[#111513]/60 px-3 py-2">
            <p className="truncate text-xs font-medium text-[#f4f1e8]">{user.full_name}</p>
            <p className="font-mono text-[10px] tracking-widest text-[#e7c943] uppercase">
              {user.role}
            </p>
          </div>
        )}
        <button
          type="button"
          onClick={onLogout}
          className="flex min-h-[40px] w-full items-center justify-center gap-2 border border-[#b9b5a8]/25 bg-[#111513]/50 px-3 py-2 font-mono text-[11px] tracking-wider text-[#b9b5a8] uppercase hover:border-red-400/60 hover:text-red-200"
        >
          <LogOut className="h-3.5 w-3.5" />
          {(!collapsed || mobile) && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );
}
