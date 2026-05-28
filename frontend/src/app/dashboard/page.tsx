"use client";
import { useEffect, useState, useCallback } from "react";
import { Activity, AlertTriangle, Camera, Cpu, Zap, TrendingUp } from "lucide-react";
import TopBar from "@/components/layout/TopBar";
import StatCard from "@/components/dashboard/StatCard";
import LiveDetectionFeed from "@/components/dashboard/LiveDetectionFeed";
import CameraGrid from "@/components/dashboard/CameraGrid";
import DetectionChart from "@/components/charts/DetectionChart";
import { analyticsApi, cameraApi } from "@/lib/api";
import { useStore } from "@/hooks/useStore";
import type { DashboardStats } from "@/types";
import type { Camera as CameraType } from "@/types";

function generateMockChartData() {
  const hours = Array.from({ length: 24 }, (_, i) => {
    const h = i.toString().padStart(2, "0");
    return {
      time: `${h}:00`,
      critical: Math.floor(Math.random() * 5),
      high: Math.floor(Math.random() * 12),
      medium: Math.floor(Math.random() * 20),
      low: Math.floor(Math.random() * 30),
    };
  });
  return hours;
}

export default function DashboardPage() {
  const { setDashboardStats, setCameras, cameras } = useStore((s) => ({
    setDashboardStats: s.setDashboardStats,
    setCameras: s.setCameras,
    cameras: s.cameras,
  }));
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [chartData] = useState(generateMockChartData());

  const loadData = useCallback(async () => {
    try {
      const [statsRes, camRes] = await Promise.all([
        analyticsApi.dashboard(),
        cameraApi.list(),
      ]);
      setStats(statsRes.data);
      setDashboardStats(statsRes.data);
      setCameras(camRes.data);
    } catch {
      // Use mock data when API unavailable
      const mockStats: DashboardStats = {
        total_detections_today: 247,
        total_alerts_pending: 8,
        active_cameras: 6,
        total_cameras: 8,
        active_modules: 4,
        critical_events_today: 3,
        detections_change_pct: 12.5,
        cameras_online_pct: 75,
        module_stats: [],
      };
      setStats(mockStats);
      setDashboardStats(mockStats);
    }
  }, [setDashboardStats, setCameras]);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, [loadData]);

  const statCards = stats
    ? [
        {
          title: "Detections Today",
          value: stats.total_detections_today,
          icon: Activity,
          color: "bg-blue-900/40 text-blue-400",
          change: stats.detections_change_pct,
          changeLabel: "vs yesterday",
        },
        {
          title: "Pending Alerts",
          value: stats.total_alerts_pending,
          icon: AlertTriangle,
          color: "bg-red-900/40 text-red-400",
          subtitle: `${stats.critical_events_today} critical`,
        },
        {
          title: "Active Cameras",
          value: `${stats.active_cameras}/${stats.total_cameras}`,
          icon: Camera,
          color: "bg-green-900/40 text-green-400",
          change: stats.cameras_online_pct - 100,
          changeLabel: "online",
        },
        {
          title: "Active Modules",
          value: stats.active_modules,
          icon: Cpu,
          color: "bg-purple-900/40 text-purple-400",
          subtitle: "of 6 available",
        },
      ]
    : [];

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <TopBar title="Dashboard" />
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((card, i) => (
            <StatCard key={card.title} {...card} index={i} />
          ))}
        </div>

        {/* Main content grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Chart */}
          <div className="lg:col-span-2">
            <DetectionChart data={chartData} />
          </div>

          {/* Module stats */}
          <div className="glass rounded-2xl p-5">
            <div className="flex items-center gap-2 mb-4">
              <Zap className="w-4 h-4 text-purple-400" />
              <h3 className="text-sm font-semibold text-white">Module Activity</h3>
            </div>
            <div className="space-y-3">
              {(stats?.module_stats?.length
                ? stats.module_stats
                : [
                    { module_key: "security_surveillance", module_name: "Security", total_detections: 89, critical: 3, high: 12, medium: 28, low: 46 },
                    { module_key: "industrial_safety", module_name: "Industrial", total_detections: 64, critical: 1, high: 8, medium: 22, low: 33 },
                    { module_key: "body_biomechanics", module_name: "Biomechanics", total_detections: 52, critical: 0, high: 5, medium: 15, low: 32 },
                    { module_key: "fatigue_drowsiness", module_name: "Fatigue", total_detections: 42, critical: 2, high: 7, medium: 18, low: 15 },
                  ]
              ).map((m) => (
                <div key={m.module_key} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-300">{m.module_name}</span>
                    <span className="text-slate-500">{m.total_detections}</span>
                  </div>
                  <div className="flex h-1.5 rounded-full overflow-hidden bg-slate-800">
                    {m.critical > 0 && (
                      <div className="bg-red-500" style={{ width: `${(m.critical / m.total_detections) * 100}%` }} />
                    )}
                    {m.high > 0 && (
                      <div className="bg-orange-500" style={{ width: `${(m.high / m.total_detections) * 100}%` }} />
                    )}
                    {m.medium > 0 && (
                      <div className="bg-yellow-500" style={{ width: `${(m.medium / m.total_detections) * 100}%` }} />
                    )}
                    {m.low > 0 && (
                      <div className="bg-green-500" style={{ width: `${(m.low / m.total_detections) * 100}%` }} />
                    )}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-3 mt-4 pt-3 border-t border-slate-800/40">
              {[["#ef4444", "Critical"], ["#f97316", "High"], ["#eab308", "Medium"], ["#22c55e", "Low"]].map(
                ([color, label]) => (
                  <div key={label} className="flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full" style={{ background: color }} />
                    <span className="text-[10px] text-slate-500">{label}</span>
                  </div>
                )
              )}
            </div>
          </div>
        </div>

        {/* Bottom row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-80">
            <LiveDetectionFeed />
          </div>
          <CameraGrid cameras={cameras} />
        </div>
      </div>
    </div>
  );
}
