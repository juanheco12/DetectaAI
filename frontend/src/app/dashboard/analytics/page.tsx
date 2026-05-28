"use client";
import { useState } from "react";
import { BarChart3, TrendingUp, Activity, Camera } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line,
} from "recharts";
import TopBar from "@/components/layout/TopBar";
import { cn } from "@/lib/utils";

const hourlyData = Array.from({ length: 24 }, (_, i) => ({
  hour: `${i.toString().padStart(2, "0")}:00`,
  detections: Math.floor(Math.random() * 30 + 5),
  alerts: Math.floor(Math.random() * 8),
}));

const moduleData = [
  { name: "Security", value: 312, color: "#ef4444" },
  { name: "Industrial", value: 248, color: "#f59e0b" },
  { name: "Biomechanics", value: 187, color: "#6366f1" },
  { name: "Fatigue", value: 143, color: "#8b5cf6" },
  { name: "Behavior", value: 98, color: "#ec4899" },
  { name: "Urban", value: 54, color: "#10b981" },
];

const weeklyData = Array.from({ length: 7 }, (_, i) => {
  const day = new Date();
  day.setDate(day.getDate() - (6 - i));
  return {
    day: day.toLocaleDateString("en", { weekday: "short" }),
    critical: Math.floor(Math.random() * 8),
    high: Math.floor(Math.random() * 20),
    medium: Math.floor(Math.random() * 35),
    low: Math.floor(Math.random() * 50),
  };
});

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: { name: string; value: number; color: string }[]; label?: string }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#1e293b] border border-slate-700 rounded-xl p-3 shadow-xl text-xs">
      <p className="text-slate-400 mb-2">{label}</p>
      {payload.map((p) => (
        <div key={p.name} className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          <span className="text-slate-300 capitalize">{p.name}:</span>
          <span className="text-white font-semibold">{p.value}</span>
        </div>
      ))}
    </div>
  );
};

export default function AnalyticsPage() {
  const [timeRange] = useState("7d");

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <TopBar title="Analytics" />
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* KPI row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Total Detections (7d)", value: "1,042", icon: Activity, change: "+8.3%", color: "text-blue-400" },
            { label: "Alert Rate", value: "12.4%", icon: TrendingUp, change: "-2.1%", color: "text-green-400" },
            { label: "Avg Response Time", value: "4.2 min", icon: BarChart3, change: "-0.8min", color: "text-purple-400" },
            { label: "Camera Uptime", value: "94.7%", icon: Camera, change: "+1.2%", color: "text-orange-400" },
          ].map(({ label, value, icon: Icon, change, color }) => (
            <div key={label} className="glass rounded-2xl p-5">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs text-slate-500 uppercase tracking-wider">{label}</p>
                <Icon className={cn("w-4 h-4", color)} />
              </div>
              <p className="text-2xl font-bold text-white">{value}</p>
              <p className={cn("text-xs mt-1", change.startsWith("+") || change.startsWith("-0.8") ? "text-green-400" : "text-green-400")}>
                {change} vs last period
              </p>
            </div>
          ))}
        </div>

        {/* Charts row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 glass rounded-2xl p-5">
            <h3 className="text-sm font-semibold text-white mb-4">Detections by Hour (Today)</h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={hourlyData} margin={{ left: -15, right: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.06)" />
                <XAxis dataKey="hour" tick={{ fill: "#64748b", fontSize: 9 }} axisLine={false} tickLine={false} interval={3} />
                <YAxis tick={{ fill: "#64748b", fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="detections" fill="#3b82f6" radius={[3, 3, 0, 0]} opacity={0.8} />
                <Bar dataKey="alerts" fill="#ef4444" radius={[3, 3, 0, 0]} opacity={0.8} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="glass rounded-2xl p-5">
            <h3 className="text-sm font-semibold text-white mb-4">Detections by Module</h3>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={moduleData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="value">
                  {moduleData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} opacity={0.85} />
                  ))}
                </Pie>
                <Tooltip formatter={(value, name) => [value, name]} contentStyle={{ background: "#1e293b", border: "1px solid #334155", borderRadius: "12px" }} labelStyle={{ color: "#94a3b8" }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="grid grid-cols-2 gap-1.5 mt-2">
              {moduleData.map((d) => (
                <div key={d.name} className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full" style={{ background: d.color }} />
                  <span className="text-[10px] text-slate-400">{d.name}</span>
                  <span className="text-[10px] text-slate-500 ml-auto">{d.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Charts row 2 */}
        <div className="glass rounded-2xl p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Weekly Severity Trend</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={weeklyData} margin={{ left: -15, right: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.06)" />
              <XAxis dataKey="day" tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#64748b", fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="critical" stroke="#ef4444" strokeWidth={2} dot={{ r: 3, fill: "#ef4444" }} />
              <Line type="monotone" dataKey="high" stroke="#f97316" strokeWidth={2} dot={{ r: 3, fill: "#f97316" }} />
              <Line type="monotone" dataKey="medium" stroke="#eab308" strokeWidth={2} dot={{ r: 3, fill: "#eab308" }} />
              <Line type="monotone" dataKey="low" stroke="#22c55e" strokeWidth={2} dot={{ r: 3, fill: "#22c55e" }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

