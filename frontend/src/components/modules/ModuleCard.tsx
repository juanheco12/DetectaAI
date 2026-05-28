"use client";
import { motion } from "framer-motion";
import { Shield, Activity, HardHat, Map, EyeOff, Brain, CheckCircle, XCircle, Cpu } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AIModule, TenantModule } from "@/types";

const ICONS: Record<string, React.ComponentType<React.SVGProps<SVGSVGElement>>> = {
  human: Activity,
  shield: Shield,
  "hard-hat": HardHat,
  map: Map,
  "eye-off": EyeOff,
  activity: Brain,
};

interface ModuleCardProps {
  module: AIModule;
  tenantModule?: TenantModule;
  onToggle: (key: string, enabled: boolean) => void;
  index?: number;
}

export default function ModuleCard({ module, tenantModule, onToggle, index = 0 }: ModuleCardProps) {
  const enabled = tenantModule?.is_enabled ?? false;
  const Icon = ICONS[module.icon ?? "activity"] ?? Cpu;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
      className={cn(
        "glass rounded-2xl p-5 card-hover border transition-all",
        enabled ? "border-blue-500/30" : "border-transparent"
      )}
    >
      <div className="flex items-start justify-between mb-4">
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center"
          style={{ background: `${module.color}22`, border: `1px solid ${module.color}44` }}
        >
          <Icon className="w-6 h-6" style={{ color: module.color }} />
        </div>
        <button
          onClick={() => onToggle(module.key, !enabled)}
          className={cn(
            "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
            enabled
              ? "bg-blue-600/20 text-blue-400 border border-blue-500/30 hover:bg-red-900/20 hover:text-red-400 hover:border-red-700"
              : "bg-slate-800/60 text-slate-400 border border-slate-700 hover:bg-blue-900/20 hover:text-blue-400 hover:border-blue-700"
          )}
        >
          {enabled ? (
            <><CheckCircle className="w-3 h-3" /> Active</>
          ) : (
            <><XCircle className="w-3 h-3" /> Inactive</>
          )}
        </button>
      </div>

      <h3 className="text-sm font-semibold text-white mb-1">{module.name}</h3>
      <p className="text-xs text-slate-500 leading-relaxed mb-4 line-clamp-2">{module.description}</p>

      <div className="flex flex-wrap gap-1.5">
        {module.capabilities?.slice(0, 3).map((cap) => (
          <span
            key={cap}
            className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800/60 text-slate-400 border border-slate-700/50"
          >
            {cap.replace(/_/g, " ")}
          </span>
        ))}
        {(module.capabilities?.length ?? 0) > 3 && (
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800/60 text-slate-500">
            +{(module.capabilities?.length ?? 0) - 3} more
          </span>
        )}
      </div>

      <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-800/40">
        <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 capitalize">
          {module.min_plan} plan
        </span>
        {module.requires_gpu && (
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-900/30 text-purple-400 border border-purple-700/30">
            GPU
          </span>
        )}
      </div>
    </motion.div>
  );
}
