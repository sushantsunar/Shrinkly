"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/components/auth/auth-provider";
import { toast } from "sonner";
import DashboardLayout from "@/components/layout/dashboard-layout";
import {
  Search,
  Plus,
  Calendar,
  TimerOff,
  Copy,
  Pencil,
  BarChart3,
  QrCode,
  Trash2,
  TrendingUp,
  TrendingDown,
  Minus,
} from "lucide-react";

const FILTERS = [
  { label: "All", value: "" },
  { label: "Active", value: "ACTIVE" },
  { label: "Expired", value: "EXPIRED" },
];

export default function URLsPage() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const router = useRouter();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const limit = 10;

  const { data: urlsData, isLoading: loadingUrls, refetch } = useQuery({
    queryKey: ["urls", user?.id, search, statusFilter, page],
    queryFn: async () => {
      const res = await fetch(
        `/api/urls?search=${encodeURIComponent(search)}&status=${statusFilter}&page=${page}&limit=${limit}`,
        { credentials: "include" }
      );
      if (!res.ok) throw new Error("Failed to fetch URLs");
      return res.json();
    },
    enabled: !!user,
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/urls/${id}`, { method: "DELETE", credentials: "include" });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || err.detail || "Failed to delete URL");
      }
      return res.json();
    },
    onSuccess: () => {
      toast.success("URL deleted successfully");
      refetch();
    },
    onError: (error: any) => {
      toast.error(error?.message || "Something went wrong");
    },
  });

  if (isLoading || !isAuthenticated || !user) {
    router.push("/login");
    return null;
  }

  const urls = urlsData?.data?.urls || [];
  const pagination = urlsData?.data?.pagination;

  const TrendIcon = ({ value }: { value: number }) =>
    value > 0 ? (
      <span className="flex items-center gap-1 text-emerald-600"><TrendingUp className="h-4 w-4" /></span>
    ) : value < 0 ? (
      <span className="flex items-center gap-1 text-danger-500"><TrendingDown className="h-4 w-4" /></span>
    ) : (
      <span className="flex items-center gap-1 text-slate-400"><Minus className="h-4 w-4" /></span>
    );

  return (
    <DashboardLayout>
      <div className="p-6 lg:p-8">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">My URLs</h1>
            <p className="mt-1 text-sm text-slate-500">Manage all your shortened links</p>
          </div>
          <button
            onClick={() => router.push("/urls/create")}
            className="flex items-center justify-center gap-2 rounded-xl bg-primary-500 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-primary-600 active:scale-[0.98]"
          >
            <Plus className="h-4 w-4" />
            Create Short URL
          </button>
        </div>

        {/* Search + filters */}
        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full max-w-sm">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search your links..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-11 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1">
            {FILTERS.map((f) => (
              <button
                key={f.label}
                onClick={() => { setStatusFilter(f.value); setPage(1); }}
                className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
                  statusFilter === f.value
                    ? "bg-primary-500 text-white"
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* URL cards */}
        <div className="mt-6 space-y-4">
          {loadingUrls && (
            <div className="flex h-40 items-center justify-center text-sm text-slate-400">
              Loading URLs...
            </div>
          )}

          {!loadingUrls && urls.length === 0 && (
            <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center">
              <p className="text-slate-500">No URLs found.</p>
              <button
                onClick={() => router.push("/urls/create")}
                className="mt-3 text-sm font-semibold text-primary-500 hover:text-primary-600"
              >
                Create your first short link
              </button>
            </div>
          )}

          {urls.map((url: any) => (
            <div
              key={url.id}
              className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="flex flex-col gap-5 lg:flex-row lg:items-center">
                {/* Left: link info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-base font-semibold text-primary-600">
                      shortly.app/{url.customAlias || url.shortCode}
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
                  <p className="mt-1.5 truncate text-sm text-slate-500">{url.originalUrl}</p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-4 text-xs text-slate-400">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5" />
                      {new Date(url.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <TimerOff className="h-3.5 w-3.5" />
                      {url.expiresAt ? new Date(url.expiresAt).toLocaleDateString() : "Never"}
                    </span>
                  </div>
                </div>

                {/* Right: clicks + actions */}
                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <p className="text-2xl font-bold text-slate-900">
                      {url.clickCount?.toLocaleString() ?? 0}
                    </p>
                    <p className="text-xs text-slate-500">Clicks</p>
                  </div>
                  <TrendIcon value={url.clickCount || 0} />
                  <div className="flex items-center gap-1 border-l border-slate-100 pl-6">
                    <button
                      onClick={() => navigator.clipboard.writeText(`${window.location.origin}/${url.customAlias || url.shortCode}`)}
                      className="rounded-xl p-2.5 text-slate-400 transition-colors hover:bg-primary-50 hover:text-primary-500"
                      title="Copy"
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => router.push(`/urls/${url.id}`)}
                      className="rounded-xl p-2.5 text-slate-400 transition-colors hover:bg-primary-50 hover:text-primary-500"
                      title="Analytics"
                    >
                      <BarChart3 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => router.push(`/qr?url=${url.id}`)}
                      className="rounded-xl p-2.5 text-slate-400 transition-colors hover:bg-primary-50 hover:text-primary-500"
                      title="QR Code"
                    >
                      <QrCode className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => deleteMutation.mutate(url.id)}
                      className="rounded-xl p-2.5 text-slate-400 transition-colors hover:bg-danger-50 hover:text-danger-500"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination */}
        {pagination && pagination.pages > 1 && (
          <div className="mt-6 flex items-center justify-between text-sm text-slate-500">
            <p>
              Showing {((pagination.page - 1) * limit) + 1} to{" "}
              {Math.min(pagination.page * limit, pagination.total)} of {pagination.total} entries
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={pagination.page <= 1}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-40"
              >
                Previous
              </button>
              <button
                onClick={() => setPage((p) => p + 1)}
                disabled={pagination.page >= pagination.pages}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}