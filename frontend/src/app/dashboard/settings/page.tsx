"use client";
import { useState } from "react";
import { Settings, User, Bell, Shield, Database, Palette } from "lucide-react";
import { motion } from "framer-motion";
import TopBar from "@/components/layout/TopBar";
import { useStore } from "@/hooks/useStore";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";

const TABS = [
  { key: "profile", label: "Profile", icon: User },
  { key: "notifications", label: "Notifications", icon: Bell },
  { key: "security", label: "Security", icon: Shield },
  { key: "organization", label: "Organization", icon: Database },
  { key: "appearance", label: "Appearance", icon: Palette },
];

function ToggleSwitch({ enabled, onChange }: { enabled: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!enabled)}
      className={cn(
        "relative w-11 h-6 rounded-full transition-colors",
        enabled ? "bg-blue-600" : "bg-slate-700"
      )}
    >
      <div className={cn(
        "absolute top-1 w-4 h-4 rounded-full bg-white transition-transform",
        enabled ? "translate-x-6" : "translate-x-1"
      )} />
    </button>
  );
}

export default function SettingsPage() {
  const user = useStore((s) => s.user);
  const [activeTab, setActiveTab] = useState("profile");
  const [notifications, setNotifications] = useState({
    email_alerts: true,
    push_alerts: true,
    critical_only: false,
    daily_summary: true,
    weekly_report: false,
  });

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <TopBar title="Settings" />
      <div className="flex-1 overflow-y-auto p-6">
        <div className="flex gap-6">
          {/* Sidebar tabs */}
          <div className="w-48 shrink-0">
            <div className="glass rounded-2xl p-2 space-y-1">
              {TABS.map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  onClick={() => setActiveTab(key)}
                  className={cn(
                    "flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm transition",
                    activeTab === key
                      ? "bg-blue-600/20 text-blue-400 border border-blue-500/30"
                      : "text-slate-400 hover:bg-slate-800/60 hover:text-white"
                  )}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Content */}
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex-1"
          >
            {activeTab === "profile" && (
              <div className="glass rounded-2xl p-6 space-y-6">
                <h3 className="text-base font-semibold text-white">Profile Settings</h3>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-2xl font-bold">
                    {user?.full_name?.[0] ?? "U"}
                  </div>
                  <div>
                    <p className="font-semibold text-white">{user?.full_name ?? "User"}</p>
                    <p className="text-sm text-slate-400">{user?.email ?? ""}</p>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-blue-900/30 text-blue-400 mt-1 inline-block capitalize">{user?.role}</span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-slate-400 mb-2">Full Name</label>
                    <input defaultValue={user?.full_name} className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-2">Email</label>
                    <input defaultValue={user?.email} type="email" className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                </div>
                <button onClick={() => toast.success("Profile updated")} className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-medium transition">
                  Save Changes
                </button>
              </div>
            )}

            {activeTab === "notifications" && (
              <div className="glass rounded-2xl p-6 space-y-5">
                <h3 className="text-base font-semibold text-white">Notification Settings</h3>
                {Object.entries(notifications).map(([key, val]) => (
                  <div key={key} className="flex items-center justify-between py-2 border-b border-slate-800/40 last:border-0">
                    <div>
                      <p className="text-sm font-medium text-white capitalize">{key.replace(/_/g, " ")}</p>
                      <p className="text-xs text-slate-500">
                        {key === "email_alerts" && "Receive alerts via email"}
                        {key === "push_alerts" && "Browser push notifications"}
                        {key === "critical_only" && "Only notify on critical severity"}
                        {key === "daily_summary" && "Daily detection summary"}
                        {key === "weekly_report" && "Automated weekly PDF report"}
                      </p>
                    </div>
                    <ToggleSwitch enabled={val} onChange={(v) => setNotifications({ ...notifications, [key]: v })} />
                  </div>
                ))}
              </div>
            )}

            {activeTab === "security" && (
              <div className="glass rounded-2xl p-6 space-y-5">
                <h3 className="text-base font-semibold text-white">Security Settings</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs text-slate-400 mb-2">Current Password</label>
                    <input type="password" className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="••••••••" />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-2">New Password</label>
                    <input type="password" className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="••••••••" />
                  </div>
                  <button onClick={() => toast.success("Password updated")} className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-medium transition">
                    Update Password
                  </button>
                </div>
                <div className="mt-6 pt-5 border-t border-slate-800">
                  <p className="text-sm font-medium text-white mb-2">Active Sessions</p>
                  <div className="glass rounded-xl p-4">
                    <p className="text-sm text-slate-300">Current session – Chrome / Linux</p>
                    <p className="text-xs text-slate-500">Last active: just now · IP: 127.0.0.1</p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "organization" && (
              <div className="glass rounded-2xl p-6 space-y-5">
                <h3 className="text-base font-semibold text-white">Organization Settings</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-slate-400 mb-2">Organization Name</label>
                    <input defaultValue="Acme Corp" className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-2">Industry</label>
                    <select className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                      <option value="industrial">Industrial</option>
                      <option value="security">Security</option>
                      <option value="government">Government</option>
                    </select>
                  </div>
                </div>
                <div className="glass rounded-xl p-4 mt-4">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-medium text-white">Current Plan</p>
                    <span className="text-xs px-3 py-1 rounded-full bg-purple-900/30 text-purple-400 border border-purple-700/30">Professional</span>
                  </div>
                  <p className="text-xs text-slate-400">8 cameras · 25 users · 4 active modules</p>
                </div>
              </div>
            )}

            {activeTab === "appearance" && (
              <div className="glass rounded-2xl p-6 space-y-5">
                <h3 className="text-base font-semibold text-white">Appearance</h3>
                <div>
                  <p className="text-sm font-medium text-slate-300 mb-3">Accent Color</p>
                  <div className="flex gap-3">
                    {["#3b82f6", "#6366f1", "#8b5cf6", "#ec4899", "#10b981", "#f59e0b"].map((color) => (
                      <button
                        key={color}
                        className="w-8 h-8 rounded-full border-2 border-transparent hover:border-white transition"
                        style={{ background: color }}
                      />
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-300 mb-3">Theme</p>
                  <div className="flex gap-3">
                    {["Dark", "Darker", "AMOLED"].map((theme) => (
                      <button
                        key={theme}
                        className={cn(
                          "px-4 py-2 rounded-xl text-sm border transition",
                          theme === "Dark"
                            ? "bg-blue-600/20 text-blue-400 border-blue-500/30"
                            : "bg-slate-800/40 text-slate-400 border-slate-700 hover:border-slate-600"
                        )}
                      >
                        {theme}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
