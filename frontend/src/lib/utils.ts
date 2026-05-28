import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function severityColor(severity: string): string {
  const map: Record<string, string> = {
    critical: "text-red-400 bg-red-900/30 border-red-700",
    high: "text-orange-400 bg-orange-900/30 border-orange-700",
    medium: "text-yellow-400 bg-yellow-900/30 border-yellow-700",
    low: "text-green-400 bg-green-900/30 border-green-700",
  };
  return map[severity] ?? "text-gray-400 bg-gray-900/30 border-gray-700";
}

export function severityDot(severity: string): string {
  const map: Record<string, string> = {
    critical: "bg-red-500",
    high: "bg-orange-500",
    medium: "bg-yellow-500",
    low: "bg-green-500",
  };
  return map[severity] ?? "bg-gray-500";
}

export function cameraStatusColor(status: string): string {
  const map: Record<string, string> = {
    online: "text-green-400",
    offline: "text-gray-500",
    processing: "text-blue-400",
    error: "text-red-400",
  };
  return map[status] ?? "text-gray-400";
}

export function formatConfidence(v: number): string {
  return `${(v * 100).toFixed(1)}%`;
}

export function formatRelative(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const s = Math.floor(diff / 1000);
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

export function moduleKeyToName(key: string): string {
  const map: Record<string, string> = {
    body_biomechanics: "Body & Biomechanics",
    security_surveillance: "Security & Surveillance",
    industrial_safety: "Industrial Safety",
    urban_detection: "Urban Detection",
    fatigue_drowsiness: "Fatigue & Drowsiness",
    behavior_analysis: "Behavior Analysis",
  };
  return map[key] ?? key.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}
