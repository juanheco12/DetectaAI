"use client";
import { Bell, Search, Wifi } from "lucide-react";
import { useStore } from "@/hooks/useStore";
import { cn, severityDot, formatRelative } from "@/lib/utils";
import { useState } from "react";

export default function TopBar({ title }: { title?: string }) {
  const { liveAlerts, liveDetections } = useStore((s) => ({
    liveAlerts: s.liveAlerts,
    liveDetections: s.liveDetections,
  }));
  const [showAlerts, setShowAlerts] = useState(false);
  const pending = liveAlerts.filter((a) => a.status === "pending").length;

  return (
    <header className="h-16 bg-[#0f172a]/80 backdrop-blur border-b border-slate-800/50 flex items-center justify-between px-6 shrink-0">
      <div className="flex items-center gap-4">
        {title && <h1 className="text-lg font-semibold text-white">{title}</h1>}
        <div className="hidden md:flex items-center gap-2 bg-slate-800/60 rounded-xl px-3 py-2 w-64">
          <Search className="w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search detections, cameras…"
            className="bg-transparent text-sm text-slate-300 placeholder-slate-500 outline-none w-full"
          />
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Live indicator */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-green-900/20 border border-green-800/40">
          <div className="w-2 h-2 rounded-full bg-green-400 status-pulse" />
          <span className="text-xs text-green-400 font-medium">LIVE</span>
          <Wifi className="w-3 h-3 text-green-400" />
        </div>

        {/* Recent detections count */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-blue-900/20 border border-blue-800/40">
          <span className="text-xs text-blue-400 font-medium">{liveDetections.length} events</span>
        </div>

        {/* Alerts bell */}
        <div className="relative">
          <button
            onClick={() => setShowAlerts(!showAlerts)}
            className={cn(
              "relative p-2 rounded-xl transition",
              pending > 0 ? "bg-red-900/20 border border-red-800/40" : "hover:bg-slate-800"
            )}
          >
            <Bell className={cn("w-5 h-5", pending > 0 ? "text-red-400" : "text-slate-400")} />
            {pending > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center font-bold">
                {pending > 9 ? "9+" : pending}
              </span>
            )}
          </button>

          {showAlerts && (
            <div className="absolute right-0 top-12 w-80 bg-[#1e293b] border border-slate-700 rounded-2xl shadow-2xl z-50 overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-700">
                <p className="text-sm font-semibold text-white">Live Alerts</p>
              </div>
              <div className="max-h-72 overflow-y-auto">
                {liveAlerts.length === 0 ? (
                  <p className="text-center text-slate-500 text-sm py-6">No alerts</p>
                ) : (
                  liveAlerts.slice(0, 10).map((alert) => (
                    <div key={alert.id} className="flex items-start gap-3 px-4 py-3 hover:bg-slate-800/40 transition">
                      <div className={cn("w-2 h-2 rounded-full mt-1.5 shrink-0", severityDot(alert.severity))} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-white truncate">{alert.title}</p>
                        <p className="text-xs text-slate-500 truncate">{alert.message}</p>
                        <p className="text-xs text-slate-600 mt-0.5">{formatRelative(alert.created_at)}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
