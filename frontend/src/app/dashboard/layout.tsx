"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import Sidebar from "@/components/layout/Sidebar";
import { useStore } from "@/hooks/useStore";
import { authApi } from "@/lib/api";
import { useWebSocket } from "@/hooks/useWebSocket";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const setUser = useStore((s) => s.setUser);

  useWebSocket();

  useEffect(() => {
    const token = Cookies.get("access_token");
    if (!token) {
      router.push("/login");
      return;
    }
    authApi.me()
      .then((res) => setUser(res.data))
      .catch(() => {
        Cookies.remove("access_token");
        router.push("/login");
      });
  }, [router, setUser]);

  return (
    <div className="flex h-screen overflow-hidden bg-[#020617]">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        {children}
      </main>
    </div>
  );
}
