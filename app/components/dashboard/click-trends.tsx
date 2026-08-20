"use client";

import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/components/auth/auth-provider";

export default function ClickTrends({ range }: { range?: string }) {
  const { user } = useAuth();

  const { data, isLoading } = useQuery({
    queryKey: ["dashboard-analytics", user?.id, range],
    queryFn: async () => {
      const res = await fetch(`/api/dashboard/analytics?range=${range || "30d"}`, {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to fetch analytics");
      return res.json();
    },
    enabled: !!user,
  });

  if (isLoading || !data) return null;

  const { totalClicks, uniqueVisitors, todayClicks, averageDailyClicks } = data.summary;
  const { devices, browsers, operatingSystems, countries, referrers, clickTimeline } = data;

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm mb-6">
      <h3 className="text-xl font-medium text-gray-900 mb-6">Analytics Overview</h3>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div>
          <p className="text-lg text-gray-500">Total Clicks</p>
          <p className="text-2xl font-bold text-primary-600">{totalClicks}</p>
        </div>
        <div>
          <p className="text-lg text-gray-500">Unique Visitors</p>
          <p className="text-2xl font-bold text-primary-600">{uniqueVisitors}</p>
        </div>
        <div>
          <p className="text-lg text-gray-500">Today's Clicks</p>
          <p className="text-2xl font-bold text-primary-600">{todayClicks}</p>
        </div>
        <div>
          <p className="text-lg text-gray-500">Avg Daily</p>
          <p className="text-2xl font-bold text-primary-600">{averageDailyClicks}</p>
        </div>
      </div>
      
      {/* Device Breakdown */}
      {devices && (
        <div className="grid grid-cols-2 gap-3 mb-4">
          {Object.entries(devices as Record<string, number>).map(([key, value]) => (
            <div key={key} className="bg-primary-50 rounded-pixel p-3">
              <p className="text-xs text-gray-500 capitalize">{key}</p>
              <p className="text-xl font-bold">{value}</p>
            </div>
          ))}
        </div>
      )}
      
      {/* Browser Breakdown */}
      {browsers && (
        <div className="grid grid-cols-2 gap-3 mb-4">
          {Object.entries(browsers as Record<string, number>).map(([key, value]) => (
            <div key={key} className="bg-primary-50 rounded-pixel p-3">
              <p className="text-xs text-gray-500 capitalize">{key}</p>
              <p className="text-xl font-bold">{value}</p>
            </div>
          ))}
        </div>
      )}
      
      {/* OS Breakdown */}
      {operatingSystems && (
        <div className="grid grid-cols-2 gap-3 mb-4">
          {Object.entries(operatingSystems as Record<string, number>).map(([key, value]) => (
            <div key={key} className="bg-primary-50 rounded-pixel p-3">
              <p className="text-xs text-gray-500 capitalize">{key}</p>
              <p className="text-xl font-bold">{value}</p>
            </div>
          ))}
        </div>
      )}
      
      {/* Countries */}
      {countries && (
        <div>
          <p className="text-sm text-gray-500 mb-2">Top Countries</p>
          <div className="grid grid-cols-2 gap-2">
            {Object.entries(countries as Record<string, number>).slice(0, 4).map(([key, value]) => (
              <div key={key} className="bg-gray-50 rounded-pixel p-2">
                <p className="text-xs text-gray-500 capitalize">{key}</p>
                <p className="text-sm font-medium">{value}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}