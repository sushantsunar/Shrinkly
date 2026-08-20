"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/components/auth/auth-provider";
import { toast } from "sonner";
import DashboardLayout from "@/components/layout/dashboard-layout";
import {
  ChevronLeft,
  ExternalLink,
  Copy,
  Pencil,
  QrCode,
  Ban,
  MousePointerClick,
  Users,
  Calendar,
  CalendarDays,
  TrendingUp,
  Monitor,
  Smartphone,
  Tablet,
  Globe,
} from "lucide-react";

const DeviceIcon = ({ device }: { device: string }) => {
  const d = device?.toLowerCase() || "";
  if (d.includes("mobile") || d.includes("phone") || d.includes("android")) return <Smartphone className="h-4 w-4" />;
  if (d.includes("tablet")) return <Tablet className="h-4 w-4" />;
  return <Monitor className="h-4 w-4" />;
};

function Bar({ label, value, max, color = "bg-primary-500" }: { label: string; value: number; max: number; color?: string }) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-sm">
        <span className="font-medium text-slate-700 capitalize">{label}</span>
        <span className="text-slate-500">{value}</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${(value / max) * 100}%` }} />
      </div>
    </div>
  );
}

export default function URLDetailPage({ params }: { params: { id: string } }) {
  const { user } = useAuth();
  const router = useRouter();
  const { id } = params;
  const [range, setRange] = useState("30d");

  const { data: urlData, isLoading } = useQuery({
    queryKey: ["url", id],
    queryFn: async () => {
      const res = await fetch(`/api/urls/${id}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch URL");
      return res.json();
    },
    enabled: !!user && !!id,
  });

  const { data: analytics } = useQuery({
    queryKey: ["url-analytics", id, range],
    queryFn: async () => {
      const res = await fetch(`/api/urls/${id}/analytics?range=${range}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch analytics");
      return res.json();
    },
    enabled: !!user && !!id,
  });

  const { data: globalAnalytics } = useQuery({
    queryKey: ["dashboard-analytics", user?.id, range],
    queryFn: async () => {
      const res = await fetch(`/api/dashboard/analytics?range=${range}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch analytics");
      return res.json();
    },
    enabled: !!user,
  });

  const statusMutation = useMutation({
    mutationFn: async (status: string) => {
      const res = await fetch(`/api/urls/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || err.detail || "Failed to update status");
      }
      return res.json();
    },
    onSuccess: () => {
      toast.success("URL updated successfully");
    },
    onError: (error: any) => {
      toast.error(error?.message || "Something went wrong");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch(`/api/urls/${id}`, { method: "DELETE", credentials: "include" });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || err.detail || "Failed to delete URL");
      }
      return res.json();
    },
    onSuccess: () => {
      toast.success("URL deleted successfully");
      router.push("/urls");
    },
    onError: (error: any) => {
      toast.error(error?.message || "Something went wrong");
    },
  });

  if (!user) return null;
  if (isLoading) return null;
  const url = urlData?.data;
  if (!url) return null;

  const summary = analytics || {};
  const devices = globalAnalytics?.devices || {};
  const browsers = globalAnalytics?.browsers || {};
  const countries = globalAnalytics?.countries || {};
  const maxDevice = Math.max(...(Object.values(devices) as number[]), 1);
  const maxBrowser = Math.max(...(Object.values(browsers) as number[]), 1);

  const statCards = [
    { label: "Total Clicks", value: summary.total_clicks ?? summary.totalClicks ?? "-", icon: MousePointerClick },
    { label: "Unique Visitors", value: summary.unique_visitors ?? summary.uniqueVisitors ?? "-", icon: Users },
    { label: "Today's Clicks", value: summary.today_clicks ?? summary.todayClicks ?? "-", icon: Calendar },
    { label: "Avg Daily Clicks", value: summary.average_daily_clicks ?? summary.averageDailyClicks ?? "-", icon: CalendarDays },
  ];

  return (
    <DashboardLayout>
      <div className="p-6 lg:p-8">
        <button
          onClick={() => router.push("/urls")}
          className="flex items-center gap-1.5 text-sm font-medium text-slate-500 transition-colors hover:text-slate-900"
        >
          <ChevronLeft className="h-4 w-4" />
          Back to Links
        </button>

        {/* URL header */}
        <div className="mt-4 flex flex-col gap-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-3">
              <span className="font-mono text-lg font-semibold text-primary-600">
                /{url.customAlias || url.shortCode}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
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
            </div>
            <a
              href={url.originalUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-1.5 flex items-center gap-1.5 truncate text-sm text-slate-500 hover:text-slate-900"
            >
              <span className="truncate">{url.originalUrl}</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0" />
            </a>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => navigator.clipboard.writeText(`${window.location.origin}/${url.customAlias || url.shortCode}`)}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              <Copy className="h-4 w-4" /> Copy
            </button>
            <button className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50">
              <Pencil className="h-4 w-4" /> Edit
            </button>
            <button
              onClick={() => router.push(`/qr?url=${url.id}`)}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              <QrCode className="h-4 w-4" /> QR
            </button>
            <button
              onClick={() => statusMutation.mutate(url.status === "ACTIVE" ? "DISABLED" : "ACTIVE")}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-500 transition-colors hover:border-danger-200 hover:bg-danger-50 hover:text-danger-600"
            >
              <Ban className="h-4 w-4" />
              {url.status === "ACTIVE" ? "Disable" : "Enable"}
            </button>
          </div>
        </div>

        {/* Stat cards */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {statCards.map((card) => (
            <div key={card.label} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary-50 text-primary-500">
                <card.icon className="h-5 w-5" />
              </span>
              <p className="mt-4 text-3xl font-bold text-slate-900">{card.value}</p>
              <p className="mt-1 text-sm text-slate-500">{card.label}</p>
            </div>
          ))}
        </div>

        {/* Analytics chart + breakdowns */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Chart */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-900">Click Analytics</h3>
              <div className="flex items-center gap-1 rounded-xl border border-slate-200 p-1">
                {["7d", "30d", "all"].map((r) => (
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
            <div className="mt-6 space-y-6">
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div>
                  <h4 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <Monitor className="h-4 w-4 text-primary-500" /> Device Breakdown
                  </h4>
                  <div className="space-y-3">
                    {Object.keys(devices).length === 0 && <p className="text-sm text-slate-400">No data yet.</p>}
                    {Object.entries(devices).map(([k, v]) => (
                      <Bar key={k} label={k} value={v as number} max={maxDevice} />
                    ))}
                  </div>
                </div>
                <div>
                  <h4 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <Globe className="h-4 w-4 text-primary-500" /> Browser Breakdown
                  </h4>
                  <div className="space-y-3">
                    {Object.keys(browsers).length === 0 && <p className="text-sm text-slate-400">No data yet.</p>}
                    {Object.entries(browsers).map(([k, v]) => (
                      <Bar key={k} label={k} value={v as number} max={maxBrowser} color="bg-indigo-400" />
                    ))}
                  </div>
                </div>
              </div>

              {/* Countries */}
              <div>
                <h4 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-700">
                  <TrendingUp className="h-4 w-4 text-primary-500" /> Top Countries
                </h4>
                {Object.keys(countries).length === 0 ? (
                  <p className="text-sm text-slate-400">No data yet.</p>
                ) : (
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {Object.entries(countries).slice(0, 5).map(([k, v]) => (
                      <div key={k} className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
                        <span className="flex items-center gap-2.5">
                          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-100 text-xs font-bold text-primary-600">
                            {k.slice(0, 2).toUpperCase()}
                          </span>
                          <span className="font-medium capitalize text-slate-700">{k}</span>
                        </span>
                        <span className="text-sm text-slate-500">{v as number} clicks</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Recent clicks */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900">Recent Clicks</h3>
            <div className="mt-5 space-y-4">
              {Object.keys(devices).length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-400">No clicks recorded yet.</p>
              ) : (
                Object.entries(devices).map(([k, v]) => (
                  <div key={k} className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
                      <DeviceIcon device={k} />
                    </span>
                    <div className="flex-1">
                      <p className="text-sm font-medium capitalize text-slate-700">{k}</p>
                      <p className="text-xs text-slate-400">{v as number} visits</p>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="mt-6 border-t border-slate-100 pt-4">
              <button
                onClick={() => deleteMutation.mutate()}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-danger-50 py-2.5 text-sm font-semibold text-danger-600 transition-colors hover:bg-danger-100"
              >
                Delete this link
              </button>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}