"use client";
import { useEffect, useState } from "react";
import { Activity, Filter } from "lucide-react";
import { motion } from "framer-motion";
import TopBar from "@/components/layout/TopBar";
import { detectionApi } from "@/lib/api";
import { cn, severityColor, severityDot, formatConfidence, formatRelative, moduleKeyToName } from "@/lib/utils";
import type { Detection } from "@/types";

const MOCK_DETECTIONS: Detection[] = Array.from({ length: 20 }, (_, i) => ({
  id: String(i + 1),
  tenant_id: "t1",
  camera_id: `cam-${(i % 4) + 1}`,
  module_key: ["security_surveillance", "industrial_safety", "body_biomechanics", "fatigue_drowsiness"][i % 4],
  event_type: ["weapon_detected", "no_helmet", "fall_detected", "eyes_closed"][i % 4],
  label: ["Weapon Detected", "No Helmet", "Fall Detected", "Drowsiness Risk"][i % 4],
  confidence: 0.72 + Math.random() * 0.25,
  severity: (["low", "medium", "high", "critical"] as const)[i % 4],
  detected_at: new Date(Date.now() - i * 180000).toISOString(),
}));

const SEVERITY_FILTERS = ["all", "critical", "high", "medium", "low"] as const;

export default function DetectionsPage() {
  const [detections, setDetections] = useState<Detection[]>([]);
  const [severityFilter, setSeverityFilter] = useState<typeof SEVERITY_FILTERS[number]>("all");
  const [moduleFilter, setModuleFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    detectionApi.list({ limit: 100 })
      .then((res) => setDetections(res.data))
      .catch(() => setDetections(MOCK_DETECTIONS))
      .finally(() => setLoading(false));
  }, []);

  const modules = ["all", ...Array.from(new Set(detections.map((d) => d.module_key)))];
  const filtered = detections.filter((d) => {
    const sev = severityFilter === "all" || d.severity === severityFilter;
    const mod = moduleFilter === "all" || d.module_key === moduleFilter;
    return sev && mod;
  });

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <TopBar title="Detections" />
      <div className="flex-1 overflow-y-auto p-6">
        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 mb-6">
          <div className="flex items-center gap-1">
            <Filter className="w-4 h-4 text-slate-500" />
            <span className="text-xs text-slate-500">Severity:</span>
          </div>
          {SEVERITY_FILTERS.map((s) => (
            <button
              key={s}
              onClick={() => setSeverityFilter(s)}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-medium transition capitalize",
                severityFilter === s ? "bg-blue-600/20 text-blue-400 border border-blue-500/30" : "bg-slate-800/40 text-slate-400 border border-transparent hover:border-slate-700"
              )}
            >{s}</button>
          ))}
          <div className="flex items-center gap-1 ml-4">
            <span className="text-xs text-slate-500">Module:</span>
          </div>
          <select
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
            className="bg-slate-800/60 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-slate-300 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            {modules.map((m) => (
              <option key={m} value={m}>{m === "all" ? "All Modules" : moduleKeyToName(m)}</option>
            ))}
          </select>
          <span className="ml-auto text-xs text-slate-500">{filtered.length} results</span>
        </div>

        {/* Table */}
        <div className="glass rounded-2xl overflow-hidden">
          <div className="grid grid-cols-[auto,1fr,auto,auto,auto,auto] gap-4 px-5 py-3 border-b border-slate-800/50 text-xs text-slate-500 font-medium uppercase tracking-wider">
            <span>Sev</span>
            <span>Detection</span>
            <span>Module</span>
            <span>Confidence</span>
            <span>Camera</span>
            <span>Time</span>
          </div>
          <div className="divide-y divide-slate-800/30">
            {filtered.map((det, i) => (
              <motion.div
                key={det.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.02 }}
                className="grid grid-cols-[auto,1fr,auto,auto,auto,auto] gap-4 px-5 py-3.5 items-center hover:bg-slate-800/20 transition text-sm"
              >
                <div className={cn("w-2 h-2 rounded-full", severityDot(det.severity))} />
                <div>
                  <p className="font-medium text-white">{det.label}</p>
                  <p className="text-xs text-slate-500">{det.event_type.replace(/_/g, " ")}</p>
                </div>
                <span className="text-xs text-slate-400 hidden md:block">{moduleKeyToName(det.module_key)}</span>
                <span className="text-xs font-mono text-blue-400">{formatConfidence(det.confidence)}</span>
                <span className="text-xs text-slate-500 hidden lg:block font-mono">{det.camera_id}</span>
                <span className="text-xs text-slate-600">{formatRelative(det.detected_at)}</span>
              </motion.div>
            ))}
            {filtered.length === 0 && (
              <div className="text-center py-16 text-slate-600">
                <Activity className="w-8 h-8 mx-auto mb-3 opacity-30" />
                <p>No detections match your filters</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
