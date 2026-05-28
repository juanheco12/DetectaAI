import { create } from "zustand";
import { Alert, Camera, DashboardStats, Detection, TenantModule, User } from "@/types";

interface AppStore {
  user: User | null;
  setUser: (user: User | null) => void;

  cameras: Camera[];
  setCameras: (cameras: Camera[]) => void;

  tenantModules: TenantModule[];
  setTenantModules: (modules: TenantModule[]) => void;

  liveDetections: Detection[];
  addDetection: (d: Detection) => void;

  liveAlerts: Alert[];
  addAlert: (a: Alert) => void;
  markAlertRead: (id: string) => void;

  dashboardStats: DashboardStats | null;
  setDashboardStats: (stats: DashboardStats) => void;

  sidebarOpen: boolean;
  toggleSidebar: () => void;
}

export const useStore = create<AppStore>((set) => ({
  user: null,
  setUser: (user) => set({ user }),

  cameras: [],
  setCameras: (cameras) => set({ cameras }),

  tenantModules: [],
  setTenantModules: (modules) => set({ tenantModules: modules }),

  liveDetections: [],
  addDetection: (d) =>
    set((state) => ({
      liveDetections: [d, ...state.liveDetections].slice(0, 100),
    })),

  liveAlerts: [],
  addAlert: (a) =>
    set((state) => ({
      liveAlerts: [a, ...state.liveAlerts].slice(0, 50),
    })),
  markAlertRead: (id) =>
    set((state) => ({
      liveAlerts: state.liveAlerts.map((a) =>
        a.id === id ? { ...a, status: "acknowledged" as const } : a
      ),
    })),

  dashboardStats: null,
  setDashboardStats: (stats) => set({ dashboardStats: stats }),

  sidebarOpen: true,
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
}));
