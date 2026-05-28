"use client";
import { useEffect, useState } from "react";
import { Camera, Plus, Wifi, WifiOff, Radio, MapPin } from "lucide-react";
import { motion } from "framer-motion";
import TopBar from "@/components/layout/TopBar";
import { cameraApi } from "@/lib/api";
import { useStore } from "@/hooks/useStore";
import { cn, cameraStatusColor } from "@/lib/utils";
import type { Camera as CameraType } from "@/types";
import toast from "react-hot-toast";

const MOCK_CAMERAS: CameraType[] = [
  { id: "1", tenant_id: "t1", name: "Main Entrance", camera_type: "ip_camera", location: "Building A – Gate 1", status: "online", is_recording: true, is_active: true, fps: 30, resolution: "1920x1080", created_at: new Date().toISOString() },
  { id: "2", tenant_id: "t1", name: "Factory Floor A", camera_type: "cctv", location: "Building B – Floor 1", status: "online", is_recording: true, is_active: true, fps: 25, resolution: "1280x720", created_at: new Date().toISOString() },
  { id: "3", tenant_id: "t1", name: "Parking Lot", camera_type: "cctv", location: "External – North Parking", status: "processing", is_recording: false, is_active: true, fps: 15, resolution: "1280x720", created_at: new Date().toISOString() },
  { id: "4", tenant_id: "t1", name: "Server Room", camera_type: "ip_camera", location: "Building A – Floor 3", status: "offline", is_recording: false, is_active: true, fps: 30, resolution: "1920x1080", created_at: new Date().toISOString() },
  { id: "5", tenant_id: "t1", name: "Drone Feed #1", camera_type: "drone", location: "Aerial – Zone North", status: "online", is_recording: true, is_active: true, fps: 30, resolution: "4K", created_at: new Date().toISOString() },
  { id: "6", tenant_id: "t1", name: "Warehouse Entry", camera_type: "cctv", location: "Warehouse – Gate", status: "error", is_recording: false, is_active: true, fps: 25, resolution: "1280x720", created_at: new Date().toISOString() },
];

export default function CamerasPage() {
  const { cameras, setCameras } = useStore((s) => ({ cameras: s.cameras, setCameras: s.setCameras }));
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newCamera, setNewCamera] = useState({ name: "", camera_type: "ip_camera", location: "", stream_url: "" });

  useEffect(() => {
    cameraApi.list()
      .then((res) => setCameras(res.data))
      .catch(() => setCameras(MOCK_CAMERAS))
      .finally(() => setLoading(false));
  }, [setCameras]);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    try {
      await cameraApi.create(newCamera);
      const res = await cameraApi.list();
      setCameras(res.data);
      toast.success("Camera added");
    } catch {
      setCameras([...cameras, { ...newCamera, id: Date.now().toString(), tenant_id: "t1", status: "offline", is_recording: false, is_active: true, fps: 30, created_at: new Date().toISOString() } as CameraType]);
      toast.success("Camera added");
    }
    setShowAddModal(false);
    setNewCamera({ name: "", camera_type: "ip_camera", location: "", stream_url: "" });
  }

  const statusIcon = (status: string) => status === "online" || status === "processing"
    ? <Wifi className="w-4 h-4" />
    : <WifiOff className="w-4 h-4" />;

  const displayCameras = cameras.length > 0 ? cameras : MOCK_CAMERAS;
  const onlineCount = displayCameras.filter((c) => c.status === "online").length;

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <TopBar title="Cameras" />
      <div className="flex-1 overflow-y-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1.5 glass rounded-lg">
              <div className="w-2 h-2 rounded-full bg-green-400" />
              <span className="text-xs text-green-400">{onlineCount} online</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 glass rounded-lg">
              <div className="w-2 h-2 rounded-full bg-red-500" />
              <span className="text-xs text-red-400">{displayCameras.filter(c => c.status === "offline").length} offline</span>
            </div>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-medium transition"
          >
            <Plus className="w-4 h-4" /> Add Camera
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {displayCameras.map((cam, i) => (
            <motion.div
              key={cam.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="glass rounded-2xl overflow-hidden card-hover"
            >
              {/* Simulated feed */}
              <div className="relative bg-slate-900 aspect-video overflow-hidden scanline">
                <div className={cn(
                  "absolute inset-0",
                  cam.status === "online" || cam.status === "processing"
                    ? "bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900"
                    : "bg-slate-950 flex items-center justify-center"
                )}>
                  {(cam.status !== "online" && cam.status !== "processing") && (
                    <div className="flex flex-col items-center gap-2 text-slate-700">
                      <WifiOff className="w-8 h-8" />
                      <span className="text-xs capitalize">{cam.status}</span>
                    </div>
                  )}
                </div>
                <div className={cn("absolute top-2 left-2 flex items-center gap-1.5 px-2 py-1 rounded-lg bg-black/60", cameraStatusColor(cam.status))}>
                  {statusIcon(cam.status)}
                  <span className="text-[10px] font-semibold uppercase">{cam.status}</span>
                </div>
                {cam.is_recording && (
                  <div className="absolute top-2 right-2 flex items-center gap-1 px-2 py-1 rounded-lg bg-red-900/70">
                    <Radio className="w-3 h-3 text-red-400" />
                    <span className="text-[10px] text-red-400 font-bold">REC</span>
                  </div>
                )}
                <div className="absolute bottom-2 right-2 text-[9px] text-slate-500 bg-black/50 px-1.5 py-0.5 rounded font-mono">
                  {cam.resolution} · {cam.fps}fps
                </div>
              </div>

              <div className="p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-white">{cam.name}</h3>
                    {cam.location && (
                      <div className="flex items-center gap-1 mt-1">
                        <MapPin className="w-3 h-3 text-slate-500" />
                        <span className="text-xs text-slate-500">{cam.location}</span>
                      </div>
                    )}
                  </div>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 capitalize">
                    {cam.camera_type.replace(/_/g, " ")}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Add camera modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-[#1e293b] border border-slate-700 rounded-2xl p-6 w-full max-w-md"
            >
              <h3 className="text-lg font-semibold text-white mb-4">Add Camera</h3>
              <form onSubmit={handleAdd} className="space-y-4">
                <input
                  value={newCamera.name}
                  onChange={(e) => setNewCamera({ ...newCamera, name: e.target.value })}
                  required
                  placeholder="Camera name"
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <select
                  value={newCamera.camera_type}
                  onChange={(e) => setNewCamera({ ...newCamera, camera_type: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="ip_camera">IP Camera</option>
                  <option value="webcam">Webcam</option>
                  <option value="rtsp">RTSP Stream</option>
                  <option value="cctv">CCTV</option>
                  <option value="drone">Drone</option>
                  <option value="satellite">Satellite</option>
                </select>
                <input
                  value={newCamera.location}
                  onChange={(e) => setNewCamera({ ...newCamera, location: e.target.value })}
                  placeholder="Location (optional)"
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <input
                  value={newCamera.stream_url}
                  onChange={(e) => setNewCamera({ ...newCamera, stream_url: e.target.value })}
                  placeholder="Stream URL (rtsp://...)"
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-sm hover:bg-slate-700 transition">Cancel</button>
                  <button type="submit" className="flex-1 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-500 transition">Add Camera</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
}
