"use client";

import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/components/auth/auth-provider";

export interface MostVisited {
  shortCode: string | null;
  originalUrl: string;
  clicks: number;
}

export default function MostVisited({ mostVisited }: { mostVisited?: MostVisited }) {
  const { user } = useAuth();

  const { data, isLoading } = useQuery({
    queryKey: ["most-visited", user?.id],
    queryFn: async () => {
      const res = await fetch(`/api/dashboard/stats?includeMostVisited=true`, {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to fetch most visited");
      return res.json();
    },
    enabled: !!user,
  });

  if (isLoading || !data) return null;

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm mb-6">
      <h3 className="text-xl font-medium text-gray-900 mb-4">Most Visited</h3>
      
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <p className="text-lg font-medium text-gray-600">{mostVisited?.originalUrl || data.mostVisited?.originalUrl || "-"}</p>
          <p className="text-2xl font-bold text-primary-600">{mostVisited?.clicks || data.mostVisited?.clicks || 0} clicks</p>
        </div>
        <a
          href={`/urls/${data.mostVisited?.id || ""}`}
          className="inline-flex items-center gap-1 text-primary-600 hover:text-primary-700 transition-colors"
        >
          View analytics
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M5 13l4 4L19 7"></path>
          </svg>
        </a>
      </div>
    </div>
  );
}