"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/auth-provider";
import { toast } from "sonner";
import DashboardLayout from "@/components/layout/dashboard-layout";
import {
  Link as LinkIcon,
  CheckCircle2,
  XCircle,
  ChevronDown,
  Sparkles,
  Copy,
  ExternalLink,
  QrCode,
  PartyPopper,
  Check,
} from "lucide-react";

const EXPIRY_OPTIONS = [
  { label: "Never", value: "never" },
  { label: "1 Day", value: "1d" },
  { label: "7 Days", value: "7d" },
  { label: "30 Days", value: "30d" },
  { label: "Custom Date", value: "custom" },
];

export default function CreateURLPage() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const router = useRouter();

  const [originalUrl, setOriginalUrl] = useState("");
  const [customAlias, setCustomAlias] = useState("");
  const [expiry, setExpiry] = useState("never");
  const [customDate, setCustomDate] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [aliasStatus, setAliasStatus] = useState<"idle" | "checking" | "available" | "taken">("idle");
  const [created, setCreated] = useState<any>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) router.push("/login");
  }, [isLoading, isAuthenticated, router]);

  // Check alias availability
  useEffect(() => {
    if (!customAlias || customAlias.length < 3) {
      setAliasStatus("idle");
      return;
    }
    setAliasStatus("checking");
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/urls/check-alias?alias=${encodeURIComponent(customAlias)}`, {
          credentials: "include",
        });
        const data = await res.json();
        setAliasStatus(data.available ? "available" : "taken");
      } catch {
        setAliasStatus("idle");
      }
    }, 500);
    return () => clearTimeout(t);
  }, [customAlias]);

  if (isLoading || !isAuthenticated || !user) return null;

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!originalUrl) return;
    setIsSubmitting(true);
    try {
      const body: any = { originalUrl };
      if (customAlias) body.customAlias = customAlias;
      if (expiry === "custom" && customDate) body.expiresAt = customDate;
      else if (expiry !== "never") {
        const days = parseInt(expiry);
        if (days) body.expiresAt = new Date(Date.now() + days * 86400000).toISOString();
      }

      const res = await fetch("/api/urls", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
      });
      const result = await res.json();
      if (!res.ok) {
        toast.error(result.error || result.detail || "Something went wrong");
        return;
      }
      setCreated(result.data);
      toast.success("Short URL created successfully!");
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const shortLink = created
    ? `${window.location.origin}/${created.customAlias || created.shortCode}`
    : "";

  const copy = () => {
    navigator.clipboard.writeText(shortLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <DashboardLayout>
      <div className="p-6 lg:p-8">
        <div className="max-w-2xl">
          <h1 className="text-2xl font-bold text-slate-900">Create Short URL</h1>
          <p className="mt-1 text-sm text-slate-500">
            Turn your long URL into a simple, shareable link.
          </p>

          {created ? (
            /* Success state */
            <div className="mt-8 rounded-3xl border border-emerald-200 bg-white p-8 shadow-sm">
              <div className="flex flex-col items-center text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50">
                  <PartyPopper className="h-7 w-7 text-emerald-500" />
                </span>
                <h2 className="mt-4 text-xl font-bold text-slate-900">
                  Your short link is ready! 🎉
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Share it with your audience.
                </p>

                <div className="mt-6 flex w-full items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                  <span className="flex-1 truncate text-left font-mono text-sm font-semibold text-primary-600">
                    {shortLink}
                  </span>
                  <button
                    onClick={copy}
                    className="flex items-center gap-1.5 rounded-xl bg-primary-500 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary-600"
                  >
                    {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    {copied ? "Copied" : "Copy"}
                  </button>
                </div>

                <div className="mt-5 flex w-full flex-col gap-2 sm:flex-row">
                  <a
                    href={shortLink}
                    target="_blank"
                    rel="noreferrer"
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                  >
                    <ExternalLink className="h-4 w-4" /> Open
                  </a>
                  <button
                    onClick={() => router.push(`/qr?url=${created.id}`)}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                  >
                    <QrCode className="h-4 w-4" /> QR Code
                  </button>
                </div>

                <div className="mt-6 flex items-center gap-4 border-t border-slate-100 pt-6 text-sm">
                  <button onClick={() => router.push("/dashboard")} className="font-medium text-slate-500 hover:text-slate-900">
                    Home
                  </button>
                  <span className="text-slate-200">|</span>
                  <button onClick={() => router.push("/urls")} className="font-medium text-slate-500 hover:text-slate-900">
                    Links
                  </button>
                  <span className="text-slate-200">|</span>
                  <button onClick={() => router.push(`/urls/${created.id}`)} className="font-medium text-slate-500 hover:text-slate-900">
                    Stats
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* Form */
            <form
              onSubmit={onSubmit}
              className="mt-8 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm"
            >
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Destination URL <span className="text-danger-500">*</span>
                </label>
                <div className="relative">
                  <LinkIcon className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="url"
                    value={originalUrl}
                    onChange={(e) => setOriginalUrl(e.target.value)}
                    placeholder="https://example.com/very/long/url"
                    required
                    className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div className="mt-6">
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Custom Alias <span className="font-normal text-slate-400">(Optional)</span>
                </label>
                <div className="flex items-center overflow-hidden rounded-xl border border-slate-200 focus-within:ring-2 focus-within:ring-primary-500">
                  <span className="flex items-center gap-1 border-r border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500">
                    shortly.app/
                  </span>
                  <input
                    value={customAlias}
                    onChange={(e) => setCustomAlias(e.target.value)}
                    placeholder="my-brand"
                    className="w-full py-3 pl-3 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                  />
                  <span className="flex items-center pr-4">
                    {aliasStatus === "available" && (
                      <span className="flex items-center gap-1 text-xs font-semibold text-emerald-600">
                        <CheckCircle2 className="h-4 w-4" /> Alias available
                      </span>
                    )}
                    {aliasStatus === "taken" && (
                      <span className="flex items-center gap-1 text-xs font-semibold text-danger-500">
                        <XCircle className="h-4 w-4" /> Alias taken
                      </span>
                    )}
                  </span>
                </div>
              </div>

              <div className="mt-6">
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Expiration Date
                </label>
                <div className="relative">
                  <select
                    value={expiry}
                    onChange={(e) => setExpiry(e.target.value)}
                    className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-3 pl-4 pr-10 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    {EXPIRY_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                </div>
                {expiry === "custom" && (
                  <input
                    type="date"
                    value={customDate}
                    onChange={(e) => setCustomDate(e.target.value)}
                    className="mt-3 w-full rounded-xl border border-slate-200 bg-white py-3 px-4 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-8 flex w-full items-center justify-center gap-2 rounded-2xl bg-primary-500 py-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-primary-600 active:scale-[0.98] disabled:opacity-50"
              >
                <Sparkles className="h-4 w-4" />
                {isSubmitting ? "Creating..." : "Create Short URL"}
              </button>
            </form>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}