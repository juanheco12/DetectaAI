"use client";
import { motion, AnimatePresence } from "framer-motion";
import { Activity, AlertTriangle } from "lucide-react";
import { useStore } from "@/hooks/useStore";
import { cn, severityColor, severityDot, formatRelative, formatConfidence } from "@/lib/utils";

export default function LiveDetectionFeed() {
  const liveDetections = useStore((s) => s.liveDetections);

  return (
    <div className="glass rounded-2xl flex flex-col overflow-hidden h-full">
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800/50">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-blue-400" />
          <h3 className="text-sm font-semibold text-white">Live Detections</h3>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-400 status-pulse" />
          <span className="text-xs text-green-400">LIVE</span>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto">
        <AnimatePresence initial={false}>
          {liveDetections.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 text-slate-600">
              <Activity className="w-8 h-8 mb-2 opacity-30" />
              <p className="text-sm">Waiting for detections…</p>
            </div>
          ) : (
            liveDetections.map((det, i) => (
              <motion.div
                key={det.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ delay: i === 0 ? 0 : 0 }}
                className="flex items-start gap-3 px-5 py-3 border-b border-slate-800/30 hover:bg-slate-800/20 transition"
              >
                <div className={cn("w-2 h-2 rounded-full mt-1.5 shrink-0", severityDot(det.severity))} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-white truncate">{det.label}</p>
                    <span className={cn("text-xs px-2 py-0.5 rounded-full border", severityColor(det.severity))}>
                      {det.severity}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 mt-0.5">
                    <span className="text-xs text-slate-500">{det.module_key.replace(/_/g, " ")}</span>
                    <span className="text-xs text-blue-400">{formatConfidence(det.confidence)}</span>
                    <span className="text-xs text-slate-600">{formatRelative(det.detected_at)}</span>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
