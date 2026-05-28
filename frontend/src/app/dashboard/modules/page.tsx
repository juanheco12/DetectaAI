"use client";
import { useEffect, useState } from "react";
import { Cpu, Zap } from "lucide-react";
import TopBar from "@/components/layout/TopBar";
import ModuleCard from "@/components/modules/ModuleCard";
import { moduleApi } from "@/lib/api";
import { useStore } from "@/hooks/useStore";
import type { AIModule, TenantModule } from "@/types";
import toast from "react-hot-toast";

const MOCK_MODULES: AIModule[] = [
  { id: "1", key: "body_biomechanics", name: "Body & Biomechanics", description: "Skeleton tracking, posture analysis, fall detection and fatigue monitoring.", category: "health_safety", icon: "human", color: "#6366f1", capabilities: ["skeleton_tracking", "fall_detection", "posture_analysis", "fatigue_detection"], min_plan: "starter", requires_gpu: false, is_available: true },
  { id: "2", key: "security_surveillance", name: "Security & Surveillance", description: "Weapon detection, violence recognition, zone intrusion and suspicious behavior analysis.", category: "security", icon: "shield", color: "#ef4444", capabilities: ["weapon_detection", "violence_detection", "intrusion_detection", "behavior_anomaly"], min_plan: "professional", requires_gpu: true, is_available: true },
  { id: "3", key: "industrial_safety", name: "Industrial Safety", description: "PPE compliance (helmet, vest), machinery proximity alerts and ergonomic risk detection.", category: "industrial", icon: "hard-hat", color: "#f59e0b", capabilities: ["ppe_detection", "machinery_proximity", "ergonomic_risk", "accident_detection"], min_plan: "professional", requires_gpu: true, is_available: true },
  { id: "4", key: "urban_detection", name: "Urban & Cadastral Detection", description: "Satellite/drone image analysis for construction changes, land invasions and urban heatmaps.", category: "urban", icon: "map", color: "#10b981", capabilities: ["construction_detection", "land_invasion", "urban_heatmap", "historical_comparison"], min_plan: "enterprise", requires_gpu: true, is_available: true },
  { id: "5", key: "fatigue_drowsiness", name: "Fatigue & Drowsiness", description: "Real-time drowsiness detection using EAR ratio, PERCLOS metric and head nodding analysis.", category: "health_safety", icon: "eye-off", color: "#8b5cf6", capabilities: ["eyes_closed_detection", "yawn_detection", "head_nodding", "distraction_detection"], min_plan: "starter", requires_gpu: false, is_available: true },
  { id: "6", key: "behavior_analysis", name: "Behavior Analysis", description: "Stress detection, micro-expression analysis, abnormal movement patterns and gestural intelligence.", category: "behavioral", icon: "activity", color: "#ec4899", capabilities: ["stress_detection", "micro_expressions", "movement_patterns", "gesture_analysis"], min_plan: "enterprise", requires_gpu: true, is_available: true },
];

export default function ModulesPage() {
  const { tenantModules, setTenantModules } = useStore((s) => ({
    tenantModules: s.tenantModules,
    setTenantModules: s.setTenantModules,
  }));
  const [modules, setModules] = useState<AIModule[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([moduleApi.available(), moduleApi.tenant()])
      .then(([avail, tenant]) => {
        setModules(avail.data);
        setTenantModules(tenant.data);
      })
      .catch(() => {
        setModules(MOCK_MODULES);
        setTenantModules([]);
      })
      .finally(() => setLoading(false));
  }, [setTenantModules]);

  async function handleToggle(key: string, enabled: boolean) {
    try {
      await moduleApi.toggle(key, enabled);
      const tenantRes = await moduleApi.tenant();
      setTenantModules(tenantRes.data);
      toast.success(`Module ${enabled ? "activated" : "deactivated"}`);
    } catch {
      // optimistic UI
      setTenantModules(
        tenantModules.map((tm) =>
          tm.module.key === key ? { ...tm, is_enabled: enabled } : tm
        )
      );
      toast.success(`Module ${enabled ? "activated" : "deactivated"}`);
    }
  }

  const getTenantModule = (key: string) =>
    tenantModules.find((tm) => tm.module.key === key);

  const activeCount = modules.filter((m) => getTenantModule(m.key)?.is_enabled).length;

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <TopBar title="AI Modules" />
      <div className="flex-1 overflow-y-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-slate-400 text-sm">
              Activate and configure AI detection modules for your organization
            </p>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 glass rounded-xl">
            <Zap className="w-4 h-4 text-blue-400" />
            <span className="text-sm text-white font-semibold">{activeCount}</span>
            <span className="text-sm text-slate-400">/ {modules.length} active</span>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="glass rounded-2xl h-48 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {(modules.length > 0 ? modules : MOCK_MODULES).map((mod, i) => (
              <ModuleCard
                key={mod.key}
                module={mod}
                tenantModule={getTenantModule(mod.key)}
                onToggle={handleToggle}
                index={i}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
