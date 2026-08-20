"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Link2,
  ArrowRight,
  BarChart3,
  Pencil,
  QrCode,
  Timer,
  Copy,
  Check,
  Sparkles,
  Globe,
} from "lucide-react";

const FEATURES = [
  {
    icon: BarChart3,
    title: "Click Analytics",
    desc: "Dive deep into your audience. Track geographic location, device types, referrers, and daily click volumes with beautiful, real-time charts.",
  },
  {
    icon: Link2,
    title: "URL Shortening",
    desc: "Transform long, ugly links into clean, memorable, and shareable short URLs instantly.",
  },
  {
    icon: Pencil,
    title: "Custom Aliases",
    desc: "Brand your links with custom paths (e.g., shortly.app/my-brand) to increase click-through rates and trust.",
  },
  {
    icon: QrCode,
    title: "QR Codes",
    desc: "Generate scannable QR codes for your short links instantly. Perfect for offline marketing and print materials.",
  },
  {
    icon: Timer,
    title: "Link Expiration",
    desc: "Set time limits or click thresholds for your links. Once reached, redirect users to an alternate destination automatically.",
  },
];

export default function LandingPage() {
  const [longUrl, setLongUrl] = useState("");
  const [shortUrl, setShortUrl] = useState("");
  const [copied, setCopied] = useState(false);
  const [isShortening, setIsShortening] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const shorten = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!longUrl) return;
    setIsShortening(true);
    setError("");
    try {
      const res = await fetch("/api/urls", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ originalUrl: longUrl }),
      });
      const result = await res.json();
      if (!res.ok) {
        setError(result.error || result.detail || "Failed to shorten URL");
        return;
      }
      const code = result.data?.customAlias || result.data?.shortCode;
      setShortUrl(`${window.location.origin}/${code}`);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsShortening(false);
    }
  };

  const copy = () => {
    navigator.clipboard.writeText(shortUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur sticky top-0 z-10">
        <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-500 text-white">
                <Link2 className="h-5 w-5" />
              </span>
              <span className="text-xl font-bold text-slate-900">Shrinkly</span>
            </Link>
            <div className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex">
              <a href="#features" className="transition-colors hover:text-slate-900">Features</a>
              <a href="#features" className="transition-colors hover:text-slate-900">Pricing</a>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="rounded-lg px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100">
              Login
            </Link>
            <Link
              href="/register"
              className="rounded-lg bg-primary-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:bg-primary-600"
            >
              Get Started
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-7xl px-6 pt-20 pb-16 text-center">
        <h1 className="mx-auto max-w-3xl text-5xl font-extrabold leading-tight tracking-tight text-slate-900">
          Shorten URLs. <span className="text-primary-500">Track Everything.</span>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-600">
          Create shortened links, custom aliases, and detailed analytics in seconds. Join thousands of marketers and developers building better connections.
        </p>

        {/* Shorten box */}
        <div className="mx-auto mt-10 max-w-3xl">
          {!shortUrl ? (
            <form
              onSubmit={shorten}
              className="flex flex-col gap-3 rounded-3xl border border-slate-200 bg-white p-3 shadow-sm sm:flex-row sm:items-center"
            >
              <div className="relative flex-1">
                <Link2 className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                <input
                  type="url"
                  value={longUrl}
                  onChange={(e) => setLongUrl(e.target.value)}
                  placeholder="Paste your long URL here..."
                  className="w-full rounded-2xl border-0 py-3 pl-12 pr-4 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={isShortening}
                className="flex items-center justify-center gap-2 rounded-2xl bg-primary-500 px-8 py-3.5 text-sm font-semibold text-white transition-all hover:bg-primary-600 active:scale-[0.98] disabled:opacity-50"
              >
                {isShortening ? "Shortening..." : "Shorten URL"}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          ) : (
            <div className="rounded-3xl border border-slate-200 bg-white p-3 shadow-sm">
              <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                <span className="flex-1 truncate text-left font-mono text-sm font-medium text-primary-600">
                  {shortUrl}
                </span>
                <button
                  onClick={copy}
                  className="flex items-center gap-1.5 rounded-lg bg-primary-500 px-4 py-2 text-sm font-semibold text-white transition-all hover:bg-primary-600"
                >
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>
              <div className="mt-3 flex items-center justify-between px-2 pb-1">
                <p className="text-sm text-slate-500">
                  Your short link is ready!{" "}
                  <button onClick={() => { setShortUrl(""); setLongUrl(""); }} className="font-medium text-primary-500 hover:text-primary-600">
                    Shorten another
                  </button>
                </p>
                <button onClick={() => router.push("/urls")} className="flex items-center gap-1 text-sm font-medium text-primary-500 hover:text-primary-600">
                  View all links <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
          {error && <p className="mt-3 text-sm text-danger-600">{error}</p>}
        </div>

        {/* Mini stats */}
        <div className="mx-auto mt-14 flex max-w-2xl flex-wrap items-center justify-center gap-x-12 gap-y-4">
          <div>
            <p className="text-3xl font-bold text-slate-900">32</p>
            <p className="text-sm text-slate-500">Total URLs</p>
          </div>
          <div className="h-10 w-px bg-slate-200" />
          <div>
            <p className="text-3xl font-bold text-slate-900">8,492</p>
            <p className="text-sm text-slate-500">Total Clicks</p>
          </div>
          <div className="h-10 w-px bg-slate-200" />
          <div className="flex items-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-50 text-primary-500">
              <BarChart3 className="h-5 w-5" />
            </span>
            <p className="text-sm font-medium text-slate-600">
              Real-time click analytics
            </p>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-7xl px-6 pb-24">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">
            Everything you need, built in.
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-slate-600">
            Powerful features designed to give you complete control over your links.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="group rounded-3xl border border-slate-200 bg-white p-8 shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-50 text-primary-500 transition-colors group-hover:bg-primary-500 group-hover:text-white">
                <f.icon className="h-6 w-6" />
              </span>
              <h3 className="mt-5 text-lg font-semibold text-slate-900">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{f.desc}</p>
            </div>
          ))}

          {/* CTA card */}
          <div className="flex flex-col justify-center rounded-3xl bg-gradient-to-br from-primary-500 to-indigo-700 p-8 text-white shadow-lg">
            <Sparkles className="h-8 w-8" />
            <h3 className="mt-4 text-xl font-bold">Start shortening today</h3>
            <p className="mt-2 text-sm text-indigo-100">
              Create your free account and take control of your links.
            </p>
            <Link
              href="/register"
              className="mt-6 inline-flex w-fit items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-primary-600 transition-colors hover:bg-indigo-50"
            >
              Get Started <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-8 sm:flex-row">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-500 text-white">
              <Link2 className="h-4 w-4" />
            </span>
            <span className="text-sm font-semibold text-slate-900">Shrinkly</span>
            <span className="ml-2 text-sm text-slate-500">© 2024 Shrinkly SaaS. All rights reserved.</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-slate-500">
            <a href="#" className="transition-colors hover:text-slate-900">Privacy Policy</a>
            <a href="#" className="transition-colors hover:text-slate-900">Terms of Service</a>
            <a href="#" className="transition-colors hover:text-slate-900">Contact Support</a>
            <a href="#" className="flex items-center gap-1 transition-colors hover:text-slate-900">
              <Globe className="h-4 w-4" /> API Docs
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}