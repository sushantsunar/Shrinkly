"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

export default function ShortLinkRedirect() {
  const params = useParams();
  const shortCode = params?.shortCode as string;
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!shortCode) return;
    fetch(`/api/redirect/${encodeURIComponent(shortCode)}`, {
      credentials: "include",
    })
      .then((res) => {
        if (!res.ok) throw new Error("Short link not found");
        return res.json();
      })
      .then((data) => {
        if (data.originalUrl) {
          window.location.replace(data.originalUrl);
        } else {
          throw new Error("Short link not found");
        }
      })
      .catch(() => setError("This short link is not available."));
  }, [shortCode]);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full text-center">
        {error ? (
          <>
            <h1 className="text-xl font-bold text-gray-900 mb-2">Link not found</h1>
            <p className="text-gray-500 mb-6">{error}</p>
            <a href="/" className="text-primary-600 hover:text-primary-700 font-medium">
              Go to homepage
            </a>
          </>
        ) : (
          <>
            <div className="animate-spin rounded-full h-10 w-10 border-4 border-primary-600 border-t-transparent mx-auto mb-4" />
            <p className="text-gray-500">Redirecting you...</p>
          </>
        )}
      </div>
    </div>
  );
}