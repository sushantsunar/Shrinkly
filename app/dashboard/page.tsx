"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/components/auth/auth-provider";
import DashboardLayout from "@/components/layout/dashboard-layout";
import {
  Link as LinkIcon,
  MousePointerClick,
  CheckCircle2,
  XCircle,
  Plus,
  Copy,
  TrendingUp,
  Trophy,
  BarChart3,
  MoreVertical,
} from "lucide-react";

function ClickChart({ timeline }: { timeline: Record<string, number> }) {
  const entries = Object.entries(timeline);
  if (!entries.length) return null;
  const values = entries.map(([, v]) => v);
  const max = Math.max(...values, 1);
  const w = 720;
  const h = 220;
  const step = w / Math.max(entries.length - 1, 1);

  const points = entries.map(([, v], i) => `${i * step},${h - (v / max) * (h - 20)}`).join(" ");
  const area = `${points} ${w},${h} 0,${h}`;

  return (
    <div>
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full" preserveAspectRatio="none">
        <defs>
          <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6366f1" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
          </linearGradient>
        </defs>
        <polygon points={area} fill="url(#areaGrad)" />
        <polyline
          points={points}
          fill="none"
          stroke="#6366f1"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <div className="mt-2 flex justify-between text-xs text-slate-400">
        <span>{entries[0]?.[0]?.slice(5)}</span>
        <span>{entries[Math.floor(entries.length / 2)]?.[0]?.slice(5)}</span>
        <span>{entries[entries.length - 1]?.[0]?.slice(5)}</span>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user, isLoading, isAuthenticated, signOut } = useAuth();
  const router = useRouter();
  const [range, setRange] = useState("30d");

  const { data: stats } = useQuery({
    queryKey: ["dashboard-stats", user?.id],
    queryFn: async () => {
      const res = await fetch(`/api/dashboard/stats`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch stats");
      return res.json();
    },
    enabled: !!user,
  });

  const { data: recentUrls } = useQuery({
    queryKey: ["urls-recent", user?.id],
    queryFn: async () => {
      const res = await fetch(`/api/urls?page=1&limit=5`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch URLs");
      const result = await res.json();
      return result.data.urls || [];
    },
    enabled: !!user,
  });

  const { data: mostVisited } = useQuery({
    queryKey: ["most-visited", user?.id],
    queryFn: async () => {
      const res = await fetch(`/api/dashboard/stats?includeMostVisited=true`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch most visited");
      return res.json();
    },
    enabled: !!user,
  });

  const { data: analytics } = useQuery({
    queryKey: ["dashboard-analytics", user?.id, range],
    queryFn: async () => {
      const res = await fetch(`/api/dashboard/analytics?range=${range}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch analytics");
      return res.json();
    },
    enabled: !!user,
  });

  if (isLoading || !isAuthenticated || !user) {
    router.push("/login");
    return null;
  }

  const statCards = [
    { label: "Total URLs", value: stats?.totalUrls ?? "-", icon: LinkIcon, trend: "+12.5%" },
    { label: "Total Clicks", value: stats?.totalClicks ?? "-", icon: MousePointerClick, trend: "+18.2%" },
    { label: "Active Links", value: stats?.activeLinks ?? "-", icon: CheckCircle2, trend: null },
    { label: "Expired Links", value: stats?.expiredLinks ?? "-", icon: XCircle, trend: null },
  ];

  const mv = mostVisited?.mostVisited;

  return (
    <DashboardLayout>
      <div className="p-6 lg:p-8">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Welcome back!</h1>
            <p className="mt-1 text-sm text-slate-500">
              Here's what's happening with your links.
            </p>
          </div>
          <button
            onClick={() => router.push("/urls/create")}
            className="flex items-center justify-center gap-2 rounded-xl bg-primary-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-primary-600 active:scale-[0.98]"
          >
            <Plus className="h-4 w-4" />
            Create Short URL
          </button>
        </div>

        {/* Stats cards */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {statCards.map((card) => (
            <div key={card.label} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary-50 text-primary-500">
                  <card.icon className="h-5 w-5" />
                </span>
                {card.trend && (
                  <span className="flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-600">
                    <TrendingUp className="h-3.5 w-3.5" />
                    {card.trend}
                  </span>
                )}
              </div>
              <p className="mt-4 text-3xl font-bold text-slate-900">{card.value}</p>
              <p className="mt-1 text-sm text-slate-500">{card.label}</p>
            </div>
          ))}
        </div>

        {/* Charts row */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Click analytics */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">Click Analytics</h3>
                <p className="text-sm text-slate-500">Track engagement over time</p>
              </div>
              <div className="flex items-center gap-1 rounded-xl border border-slate-200 p-1">
                {["7d", "30d", "90d"].map((r) => (
                  <button
                    key={r}
                    onClick={() => setRange(r)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      range === r ? "bg-primary-500 text-white" : "text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    {r.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-6">
              {analytics ? (
                <ClickChart timeline={analytics.clickTimeline || {}} />
              ) : (
                <div className="flex h-[220px] items-center justify-center text-sm text-slate-400">
                  Loading analytics...
                </div>
              )}
            </div>
          </div>

          {/* Most visited */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-amber-500" />
              <h3 className="text-lg font-semibold text-slate-900">Most Visited</h3>
            </div>
            {mv ? (
              <div className="mt-6">
                <div className="truncate rounded-2xl bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700">
                  {mv.originalUrl}
                </div>
                <div className="mt-4">
                  <p className="font-mono text-lg font-semibold text-primary-600">/{mv.shortCode}</p>
                  <p className="mt-2 text-3xl font-bold text-slate-900">
                    {mv.clicks.toLocaleString()}
                  </p>
                  <p className="text-sm text-slate-500">Total Clicks</p>
                </div>
                <Link
                  href={`/urls/${mv.id}`}
                  className="mt-6 inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                >
                  <BarChart3 className="h-4 w-4" />
                  View Analytics
                </Link>
              </div>
            ) : (
              <p className="mt-6 text-sm text-slate-400">No clicks yet.</p>
            )}
          </div>
        </div>

        {/* Recent URLs table */}
        <div className="mt-6 rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <h3 className="text-lg font-semibold text-slate-900">Recent URLs</h3>
            <Link href="/urls" className="text-sm font-semibold text-primary-500 hover:text-primary-600">
              View All
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
                  <th className="px-6 py-3 font-semibold">Short Link</th>
                  <th className="px-6 py-3 font-semibold">Original URL</th>
                  <th className="px-6 py-3 font-semibold">Clicks</th>
                  <th className="px-6 py-3 font-semibold">Created</th>
                  <th className="px-6 py-3 font-semibold">Status</th>
                  <th className="px-6 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {(recentUrls || []).map((url: any) => (
                  <tr key={url.id} className="border-b border-slate-50 hover:bg-slate-50/50">
                    <td className="px-6 py-4">
                      <span className="font-mono font-semibold text-primary-600">
                        /{url.customAlias || url.shortCode}
                      </span>
                    </td>
                    <td className="max-w-[220px] truncate px-6 py-4 text-slate-500">
                      {url.originalUrl}
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-900">
                      {url.clickCount.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-slate-500">
                      {new Date(url.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                          url.status === "ACTIVE"
                            ? "bg-emerald-50 text-emerald-600"
                            : url.status === "EXPIRED"
                            ? "bg-danger-50 text-danger-600"
                            : "bg-amber-50 text-amber-600"
                        }`}
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-current" />
                        {url.status.charAt(0) + url.status.slice(1).toLowerCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => navigator.clipboard.writeText(`${window.location.origin}/${url.customAlias || url.shortCode}`)}
                          className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                        >
                          <Copy className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => router.push(`/urls/${url.id}`)}
                          className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                        >
                          <BarChart3 className="h-4 w-4" />
                        </button>
                        <button className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700">
                          <MoreVertical className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {(!recentUrls || recentUrls.length === 0) && (
                  <tr>
                    <td colSpan={6} className="px-6 py-10 text-center text-slate-400">
                      No URLs yet.{" "}
                      <Link href="/urls/create" className="font-medium text-primary-500 hover:text-primary-600">
                        Create your first short link
                      </Link>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <button
          onClick={() => signOut()}
          className="mt-6 text-sm font-medium text-slate-400 transition-colors hover:text-danger-600"
        >
          Logout
        </button>
      </div>
    </DashboardLayout>
  );
}