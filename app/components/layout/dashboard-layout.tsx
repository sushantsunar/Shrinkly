"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/auth-provider";
import {
  LayoutDashboard,
  Link as LinkIcon,
  PlusCircle,
  BarChart3,
  QrCode,
  Settings,
  HelpCircle,
  LogOut,
  Link2,
  Sparkles,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/urls", label: "My URLs", icon: LinkIcon },
  { href: "/urls/create", label: "Create", icon: PlusCircle },
  { href: "/dashboard", label: "Analytics", icon: BarChart3 },
  { href: "/qr", label: "QR Codes", icon: QrCode },
  { href: "/settings", label: "Settings", icon: Settings },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { user, signOut } = useAuth();
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut();
  };

  return (
    <div className="min-h-screen bg-background flex">
      <aside className="hidden lg:flex w-64 flex-col border-r border-slate-200 bg-white">
        <Link href="/dashboard" className="flex items-center gap-2.5 px-6 py-6">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-500 text-white">
            <Link2 className="h-5 w-5" />
          </span>
          <span className="text-xl font-bold text-slate-900">Shrinkly</span>
        </Link>

        <nav className="flex-1 space-y-1 px-3 py-4">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-primary-50 text-primary-600"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Icon className="h-5 w-5" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-1 border-t border-slate-100 px-3 py-4">
          <div className="mx-1 mb-3 rounded-2xl bg-gradient-to-br from-primary-500 to-indigo-700 p-4 text-white">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Sparkles className="h-4 w-4" />
              Premium Plan
            </div>
            <p className="mt-1 text-xs text-indigo-100">
              Unlimited links, advanced analytics & more.
            </p>
            <button
              onClick={() => router.push("/settings")}
              className="mt-3 w-full rounded-lg bg-white/95 py-2 text-xs font-semibold text-primary-600 transition-colors hover:bg-white"
            >
              Upgrade Now
            </button>
          </div>

          <button className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900">
            <HelpCircle className="h-5 w-5" />
            Help
          </button>
          <button
            onClick={handleSignOut}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-red-600"
          >
            <LogOut className="h-5 w-5" />
            Logout
          </button>
        </div>

        {user && (
          <div className="flex items-center gap-3 border-t border-slate-100 px-6 py-4">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-500 text-sm font-semibold text-white">
              {(user.name?.[0] || "U").toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-900">
                {user.name || "User"}
              </p>
              <p className="truncate text-xs text-slate-500">{user.email}</p>
            </div>
          </div>
        )}
      </aside>

      <main className="flex-1 min-w-0">{children}</main>
    </div>
  );
}