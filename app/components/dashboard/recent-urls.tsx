"use client";

import { Card } from "@/components/ui/card";

export interface RecentUrl {
  id: string;
  shortCode: string;
  originalUrl: string;
  customAlias: string | null;
  clickCount: number;
  status: string;
  createdAt: string;
}

export default function RecentUrls({ urls }: { urls: RecentUrl[] }) {
  if (!urls || urls.length === 0) {
    return (
      <div>
        <h3 className="text-xl font-medium text-gray-900 mb-4">Recent URLs</h3>
        <p className="text-gray-500">No URLs yet. Create your first short link!</p>
      </div>
    );
  }

  return (
    <div>
      <h3 className="text-xl font-medium text-gray-900 mb-4">Recent URLs</h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {urls.map((url) => (
          <Card key={url.id} className="p-4 hover:shadow-lg transition-shadow">
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-500">
                {url.customAlias || url.shortCode}
              </span>
              <svg
                className="h-5 w-5 text-gray-400"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2">
                <path d="M13.875 6.875l3.125 3.125M5.125 12.75l3.125 3.125M1.875 18.625l3.125 3.125 "/>
              </svg>
            </div>
            <p className="text-sm text-gray-500 truncate mt-1">{url.originalUrl}</p>
            <div className="flex items-center justify-between mt-2">
              <span className="text-xs text-gray-400">{url.clickCount} clicks</span>
              <span className="text-xs text-gray-400">{new Date(url.createdAt).toLocaleDateString()}</span>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}