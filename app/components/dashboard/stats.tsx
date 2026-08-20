"use client";

import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";

import { useAuth } from "@/components/auth/auth-provider";

interface DashboardStats {
  totalUrls: number;
  totalClicks: number;
  activeLinks: number;
  expiredLinks: number;
}

export default function DashboardStats({ stats }: { stats?: DashboardStats }) {
  const { user } = useAuth();

  const { data, isLoading } = useQuery({
    queryKey: ["dashboard-stats", user?.id],
    queryFn: async () => {
      const res = await fetch(`/api/dashboard/stats`, {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to fetch stats");
      return res.json();
    },
    enabled: !!user,
  });

  if (isLoading || !data) return null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 mb-6">
      <div className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
        <div className="text-2xl font-bold text-primary-600">{stats?.totalUrls || data.totalUrls}</div>
        <div className="text-sm text-gray-500 mt-1">Total URLs</div>
      </div>
      
      <div className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
        <div className="text-2xl font-bold text-primary-600">{stats?.totalClicks || data.totalClicks}</div>
        <div className="text-sm text-gray-500 mt-1">Total Clicks</div>
      </div>
      
      <div className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
        <div className="text-2xl font-bold text-primary-600">{stats?.activeLinks || data.activeLinks}</div>
        <div className="text-sm text-gray-500 mt-1">Active Links</div>
      </div>
      
      <div className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
        <div className="text-2xl font-bold text-danger-600">{stats?.expiredLinks || data.expiredLinks}</div>
        <div className="text-sm text-gray-500 mt-1">Expired Links</div>
      </div>
    </div>
  );
}