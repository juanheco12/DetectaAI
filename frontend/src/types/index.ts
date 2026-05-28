export interface User {
  id: string;
  tenant_id: string;
  email: string;
  full_name: string;
  role: "super_admin" | "admin" | "manager" | "operator" | "viewer";
  avatar_url?: string;
  is_active: boolean;
  last_login?: string;
  created_at: string;
}

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  industry?: string;
  logo_url?: string;
  plan: "starter" | "professional" | "enterprise";
  max_cameras: number;
  max_users: number;
  is_active: boolean;
  created_at: string;
}

export interface Camera {
  id: string;
  tenant_id: string;
  name: string;
  description?: string;
  camera_type: "webcam" | "ip_camera" | "rtsp" | "drone" | "cctv" | "satellite";
  stream_url?: string;
  location?: string;
  latitude?: number;
  longitude?: number;
  status: "online" | "offline" | "processing" | "error";
  thumbnail_url?: string;
  fps?: number;
  resolution?: string;
  is_recording: boolean;
  is_active: boolean;
  created_at: string;
}

export interface AIModule {
  id: string;
  key: string;
  name: string;
  description?: string;
  category: string;
  icon?: string;
  color?: string;
  capabilities?: string[];
  min_plan: string;
  requires_gpu: boolean;
  is_available: boolean;
}

export interface TenantModule {
  id: string;
  module_id: string;
  is_enabled: boolean;
  config?: Record<string, unknown>;
  activated_at: string;
  module: AIModule;
}

export interface Detection {
  id: string;
  tenant_id: string;
  camera_id: string;
  module_key: string;
  event_type: string;
  label: string;
  confidence: number;
  severity: "low" | "medium" | "high" | "critical";
  bounding_boxes?: BoundingBox[];
  keypoints?: Record<string, { x: number; y: number; z: number }>;
  metadata?: Record<string, unknown>;
  frame_url?: string;
  video_clip_url?: string;
  detected_at: string;
}

export interface BoundingBox {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  class: string;
}

export interface Alert {
  id: string;
  tenant_id: string;
  detection_id?: string;
  title: string;
  message: string;
  severity: "low" | "medium" | "high" | "critical";
  status: "pending" | "acknowledged" | "resolved" | "dismissed";
  module_key?: string;
  camera_name?: string;
  notification_sent: boolean;
  created_at: string;
}

export interface Report {
  id: string;
  tenant_id: string;
  title: string;
  report_type: string;
  status: "pending" | "generating" | "ready" | "failed";
  date_from?: string;
  date_to?: string;
  summary?: Record<string, unknown>;
  file_url?: string;
  created_at: string;
  completed_at?: string;
}

export interface DashboardStats {
  total_detections_today: number;
  total_alerts_pending: number;
  active_cameras: number;
  total_cameras: number;
  active_modules: number;
  critical_events_today: number;
  detections_change_pct: number;
  cameras_online_pct: number;
  module_stats: ModuleStat[];
}

export interface ModuleStat {
  module_key: string;
  module_name: string;
  total_detections: number;
  critical: number;
  high: number;
  medium: number;
  low: number;
}

export interface AuthToken {
  access_token: string;
  token_type: string;
  user_id: string;
  tenant_id: string;
  role: string;
  full_name: string;
}

export interface WSMessage {
  type: "detection" | "alert" | "pong" | "camera_status";
  data: Detection | Alert | Record<string, unknown>;
}
