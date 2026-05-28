import { WSMessage } from "@/types";

type Handler = (msg: WSMessage) => void;

class WebSocketClient {
  private ws: WebSocket | null = null;
  private handlers: Handler[] = [];
  private pingInterval: ReturnType<typeof setInterval> | null = null;
  private reconnectTimeout: ReturnType<typeof setTimeout> | null = null;
  private tenantId: string = "";
  private token: string = "";

  connect(tenantId: string, token: string) {
    this.tenantId = tenantId;
    this.token = token;
    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:8000";
    this.ws = new WebSocket(`${wsUrl}/ws/${tenantId}?token=${token}`);

    this.ws.onopen = () => {
      console.log("[WS] Connected");
      this.startPing();
    };

    this.ws.onmessage = (event) => {
      try {
        const msg: WSMessage = JSON.parse(event.data);
        this.handlers.forEach((h) => h(msg));
      } catch (_) {
        /* ignore malformed */
      }
    };

    this.ws.onclose = () => {
      console.log("[WS] Disconnected, reconnecting in 3s…");
      this.stopPing();
      this.reconnectTimeout = setTimeout(() => this.connect(this.tenantId, this.token), 3000);
    };

    this.ws.onerror = (e) => console.error("[WS] Error", e);
  }

  disconnect() {
    this.stopPing();
    if (this.reconnectTimeout) clearTimeout(this.reconnectTimeout);
    this.ws?.close();
    this.ws = null;
  }

  onMessage(handler: Handler) {
    this.handlers.push(handler);
    return () => {
      this.handlers = this.handlers.filter((h) => h !== handler);
    };
  }

  private startPing() {
    this.pingInterval = setInterval(() => {
      if (this.ws?.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify({ type: "ping" }));
      }
    }, 30000);
  }

  private stopPing() {
    if (this.pingInterval) clearInterval(this.pingInterval);
  }
}

export const wsClient = new WebSocketClient();
