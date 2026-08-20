"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/components/auth/auth-provider";
import { toast } from "sonner";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { QrCode, Copy, Download, Loader2 } from "lucide-react";

export default function QRCodePage() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  const [urlId, setUrlId] = useState<string>("");
  const [qrDataURL, setQrDataURL] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const { data: urlsData, isLoading: loadingUrls } = useQuery({
    queryKey: ["urls", user?.id],
    queryFn: async () => {
      const res = await fetch(`/api/urls?limit=50`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch URLs");
      return res.json();
    },
    enabled: !!user,
  });

  useEffect(() => {
    if (!isLoading && !isAuthenticated) router.push("/login");
    const qpUrl = searchParams.get("url");
    if (qpUrl) setUrlId(qpUrl);
  }, [isLoading, isAuthenticated, router, searchParams]);

  if (isLoading || !isAuthenticated || !user) return null;

  const urls = urlsData?.data?.urls || [];

  const generateQR = async () => {
    if (!urlId) {
      toast.error("Please select a URL");
      return;
    }
    setIsGenerating(true);
    setQrDataURL(null);
    try {
      const res = await fetch(`/api/urls/${urlId}/qr`, { credentials: "include" });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || err.detail || "Failed to generate QR code");
      }
      const blob = await res.blob();
      setQrDataURL(URL.createObjectURL(blob));
      toast.success("QR code generated successfully!");
    } catch (error: any) {
      toast.error(error?.message || "Something went wrong");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="p-6 lg:p-8">
        <div className="max-w-3xl">
          <h1 className="text-2xl font-bold text-slate-900">QR Codes</h1>
          <p className="mt-1 text-sm text-slate-500">
            Generate scannable QR codes for your short links.
          </p>

          <div className="mt-8 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Select URL
              </label>
              <select
                value={urlId}
                onChange={(e) => {
                  setUrlId(e.target.value);
                  setQrDataURL(null);
                }}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">{loadingUrls ? "Loading URLs..." : "-- Select a URL --"}</option>
                {urls.map((url: any) => (
                  <option key={url.id} value={url.id}>
                    {url.customAlias || url.shortCode} — {url.originalUrl.slice(0, 40)}
                  </option>
                ))}
              </select>
            </div>

            {urls.length === 0 && (
              <p className="mt-6 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-500">
                No URLs yet.{" "}
                <button
                  onClick={() => router.push("/urls/create")}
                  className="font-medium text-primary-500 hover:text-primary-600"
                >
                  Create a short URL first
                </button>{" "}
                to generate a QR code.
              </p>
            )}

            {urlId && (
              <button
                onClick={generateQR}
                disabled={isGenerating}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-primary-500 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-primary-600 active:scale-[0.98] disabled:opacity-50"
              >
                {isGenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : <QrCode className="h-4 w-4" />}
                {isGenerating ? "Generating..." : "Generate QR Code"}
              </button>
            )}

            {qrDataURL && (
              <div className="mt-8 border-t border-slate-100 pt-8">
                <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
                  <img
                    src={qrDataURL}
                    alt="QR code"
                    className="h-48 w-48 rounded-2xl border border-slate-200 object-cover"
                  />
                  <div className="flex-1 space-y-3">
                    <p className="text-sm text-slate-500">
                      Scan this code to visit your short link. Works great for print and offline marketing.
                    </p>
                    <div className="flex flex-col gap-2">
                      <button
                        onClick={() => navigator.clipboard.writeText(qrDataURL)}
                        className="flex items-center justify-center gap-2 rounded-xl bg-primary-500 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-600"
                      >
                        <Copy className="h-4 w-4" /> Copy QR Code
                      </button>
                      <a
                        href={qrDataURL}
                        download="qr-code.png"
                        className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                      >
                        <Download className="h-4 w-4" /> Download PNG
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}