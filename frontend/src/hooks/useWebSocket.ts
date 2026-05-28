"use client";
import { useEffect } from "react";
import Cookies from "js-cookie";
import { wsClient } from "@/lib/websocket";
import { useStore } from "@/hooks/useStore";
import { Alert, Detection } from "@/types";

export function useWebSocket() {
  const user = useStore((s) => s.user);
  const addDetection = useStore((s) => s.addDetection);
  const addAlert = useStore((s) => s.addAlert);

  useEffect(() => {
    if (!user) return;
    const token = Cookies.get("access_token");
    if (!token) return;

    wsClient.connect(user.tenant_id, token);

    const unsub = wsClient.onMessage((msg) => {
      if (msg.type === "detection") addDetection(msg.data as Detection);
      if (msg.type === "alert") addAlert(msg.data as Alert);
    });

    return () => {
      unsub();
      wsClient.disconnect();
    };
  }, [user, addDetection, addAlert]);
}
