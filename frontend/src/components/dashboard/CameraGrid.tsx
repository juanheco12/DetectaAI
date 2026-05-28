"use client";
import { motion } from "framer-motion";
import { Camera, Wifi, WifiOff, Radio } from "lucide-react";
import { cn, cameraStatusColor } from "@/lib/utils";
import type { Camera as CameraType } from "@/types";

interface CameraGridProps {
  cameras: CameraType[];
}

function CameraFeedCard({ camera, index }: { camera: CameraType; index: number }) {
  const isOnline = camera.status === "online" || camera.status === "processing";

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.05 }}
      className="glass rounded-xl overflow-hidden card-hover"
    >
      {/* Simulated feed area */}
      <div className="relative bg-slate-900 aspect-video overflow-hidden scanline">
        <div className="absolute inset-0 flex items-center justify-center">
          {isOnline ? (
            <div className="relative w-full h-full bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
              {/* Simulated video overlay */}
              <div className="absolute inset-0 opacity-20"
                style={{
                  backgroundImage: "radial-gradient(circle at 30% 40%, rgba(59,130,246,0.3) 0%, transparent 60%), radial-gradient(circle at 70% 60%, rgba(99,102,241,0.2) 0%, transparent 50%)"
                }}
              />
              {/* Mock detection boxes */}
              <div className="absolute border border-green-400/60 rounded" style={{ left: "20%", top: "30%", width: "25%", height: "40%" }}>
                <span className="absolute -top-4 left-0 text-[9px] text-green-400 bg-green-900/70 px-1">person 94%</span>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2 text-slate-600">
              <WifiOff className="w-8 h-8" />
              <span className="text-xs">No signal</span>
            </div>
          )}
        </div>

        {/* Status overlay */}
        <div className="absolute top-2 left-2 flex items-center gap-1.5 px-2 py-1 rounded-lg bg-black/60 backdrop-blur-sm">
          <div className={cn("w-1.5 h-1.5 rounded-full", isOnline ? "bg-green-400 status-pulse" : "bg-red-500")} />
          <span className={cn("text-[10px] font-medium uppercase", cameraStatusColor(camera.status))}>
            {camera.status}
          </span>
        </div>

        {camera.is_recording && (
          <div className="absolute top-2 right-2 flex items-center gap-1 px-2 py-1 rounded-lg bg-red-900/70">
            <Radio className="w-3 h-3 text-red-400" />
            <span className="text-[10px] text-red-400 font-bold">REC</span>
          </div>
        )}

        <div className="absolute bottom-2 right-2 text-[9px] text-slate-500 font-mono bg-black/50 px-1.5 py-0.5 rounded">
          {camera.resolution ?? "1920x1080"} · {camera.fps ?? 30}fps
        </div>
      </div>

      <div className="px-3 py-2">
        <p className="text-sm font-medium text-white truncate">{camera.name}</p>
        {camera.location && (
          <p className="text-xs text-slate-500 truncate">{camera.location}</p>
        )}
      </div>
    </motion.div>
  );
}

export default function CameraGrid({ cameras }: CameraGridProps) {
  return (
    <div className="glass rounded-2xl overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800/50">
        <div className="flex items-center gap-2">
          <Camera className="w-4 h-4 text-blue-400" />
          <h3 className="text-sm font-semibold text-white">Camera Feeds</h3>
        </div>
        <span className="text-xs text-slate-500">{cameras.filter(c => c.status === "online").length}/{cameras.length} online</span>
      </div>
      {cameras.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-40 text-slate-600">
          <Camera className="w-8 h-8 mb-2 opacity-30" />
          <p className="text-sm">No cameras configured</p>
        </div>
      ) : (
        <div className="p-4 grid grid-cols-2 gap-3">
          {cameras.slice(0, 4).map((cam, i) => (
            <CameraFeedCard key={cam.id} camera={cam} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
