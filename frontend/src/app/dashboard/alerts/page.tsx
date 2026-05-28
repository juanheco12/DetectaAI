"use client";
import { useEffect, useState } from "react";
import { Bell, CheckCircle, XCircle, Clock } from "lucide-react";
import { motion } from "framer-motion";
import TopBar from "@/components/layout/TopBar";
import { alertApi } from "@/lib/api";
import { cn, severityColor, severityDot, formatRelative } from "@/lib/utils";
import type { Alert } from "@/types";
import toast from "react-hot-toast";

const MOCK_ALERTS: Alert[] = [
  { id: "1", tenant_id: "t1", title: "Weapon Detected", message: "Possible weapon detected at Entry Zone 1 – Camera CAM-03", severity: "critical", status: "pending", module_key: "security_surveillance", camera_name: "CAM-03 Entry", notification_sent: true, created_at: new Date(Date.now() - 120000).toISOString() },
  { id: "2", tenant_id: "t1", title: "Worker Fall Detected", message: "Worker fall detected in Zone-2 – immediate response required", severity: "critical", status: "pending", module_key: "industrial_safety", camera_name: "CAM-07 Factory Floor", notification_sent: true, created_at: new Date(Date.now() - 300000).toISOString() },
  { id: "3", tenant_id: "t1", title: "No Helmet Detected", message: "Worker entering machinery area without required PPE", severity: "high", status: "acknowledged", module_key: "industrial_safety", camera_name: "CAM-05 Assembly", notification_sent: true, created_at: new Date(Date.now() - 600000).toISOString() },
  { id: "4", tenant_id: "t1", title: "Driver Drowsiness Risk", message: "Driver showing signs of microsleep – PERCLOS > 40%", severity: "high", status: "resolved", module_key: "fatigue_drowsiness", camera_name: "Vehicle CAM-12", notification_sent: true, created_at: new Date(Date.now() - 900000).toISOString() },
  { id: "5", tenant_id: "t1", title: "Zone Intrusion", message: "Unauthorized access detected in restricted area B", severity: "high", status: "pending", module_key: "security_surveillance", camera_name: "CAM-09 Perimeter", notification_sent: false, created_at: new Date(Date.now() - 1200000).toISOString() },
];

const STATUS_TABS = ["all", "pending", "acknowledged", "resolved"] as const;

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [filter, setFilter] = useState<typeof STATUS_TABS[number]>("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    alertApi.list()
      .then((res) => setAlerts(res.data))
      .catch(() => setAlerts(MOCK_ALERTS))
      .finally(() => setLoading(false));
  }, []);

  async function handleStatus(id: string, status: string) {
    try {
      await alertApi.update(id, status);
    } catch { /* offline */ }
    setAlerts((prev) => prev.map((a) => a.id === id ? { ...a, status: status as Alert["status"] } : a));
    toast.success(`Alert ${status}`);
  }

  const filtered = filter === "all" ? alerts : alerts.filter((a) => a.status === filter);

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <TopBar title="Alerts" />
      <div className="flex-1 overflow-y-auto p-6">
        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {STATUS_TABS.map((tab) => {
            const count = tab === "all" ? alerts.length : alerts.filter((a) => a.status === tab).length;
            return (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={cn(
                  "px-4 py-2 rounded-xl text-sm font-medium transition capitalize flex items-center gap-2",
                  filter === tab
                    ? "bg-blue-600/20 text-blue-400 border border-blue-500/30"
                    : "bg-slate-800/40 text-slate-400 hover:text-white border border-transparent"
                )}
              >
                {tab}
                <span className={cn("text-xs px-1.5 py-0.5 rounded-full", filter === tab ? "bg-blue-500/30 text-blue-300" : "bg-slate-700 text-slate-500")}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Alert list */}
        <div className="space-y-3">
          {filtered.map((alert, i) => (
            <motion.div
              key={alert.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="glass rounded-xl p-4 flex items-start gap-4"
            >
              <div className={cn("w-2 h-2 rounded-full mt-2 shrink-0", severityDot(alert.severity))} />
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-white">{alert.title}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{alert.message}</p>
                    <div className="flex items-center gap-3 mt-2">
                      {alert.camera_name && (
                        <span className="text-xs text-slate-500">📷 {alert.camera_name}</span>
                      )}
                      {alert.module_key && (
                        <span className="text-xs text-slate-500">🔬 {alert.module_key.replace(/_/g, " ")}</span>
                      )}
                      <span className="text-xs text-slate-600">{formatRelative(alert.created_at)}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={cn("text-xs px-2 py-0.5 rounded-full border", severityColor(alert.severity))}>
                      {alert.severity}
                    </span>
                    {alert.status === "pending" && (
                      <>
                        <button
                          onClick={() => handleStatus(alert.id, "acknowledged")}
                          className="p-1.5 rounded-lg bg-yellow-900/20 text-yellow-400 hover:bg-yellow-900/40 transition"
                          title="Acknowledge"
                        >
                          <Clock className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleStatus(alert.id, "resolved")}
                          className="p-1.5 rounded-lg bg-green-900/20 text-green-400 hover:bg-green-900/40 transition"
                          title="Resolve"
                        >
                          <CheckCircle className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleStatus(alert.id, "dismissed")}
                          className="p-1.5 rounded-lg bg-slate-800/60 text-slate-500 hover:bg-slate-700 transition"
                          title="Dismiss"
                        >
                          <XCircle className="w-4 h-4" />
                        </button>
                      </>
                    )}
                    {alert.status !== "pending" && (
                      <span className={cn(
                        "text-xs px-2 py-0.5 rounded-full border capitalize",
                        alert.status === "resolved" ? "text-green-400 bg-green-900/20 border-green-700" :
                        alert.status === "acknowledged" ? "text-yellow-400 bg-yellow-900/20 border-yellow-700" :
                        "text-slate-500 bg-slate-800/40 border-slate-700"
                      )}>
                        {alert.status}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
          {filtered.length === 0 && (
            <div className="text-center py-16 text-slate-600">
              <Bell className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p>No alerts in this category</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
