from fastapi import WebSocket
from collections import defaultdict
import json
import logging

logger = logging.getLogger(__name__)


class ConnectionManager:
    def __init__(self):
        self._rooms: dict[str, list[WebSocket]] = defaultdict(list)

    async def connect(self, websocket: WebSocket, room: str):
        await websocket.accept()
        self._rooms[room].append(websocket)
        logger.info(f"WS connected: room={room}, total={len(self._rooms[room])}")

    def disconnect(self, websocket: WebSocket, room: str):
        if websocket in self._rooms[room]:
            self._rooms[room].remove(websocket)
        logger.info(f"WS disconnected: room={room}")

    async def broadcast(self, room: str, payload: dict):
        dead = []
        for ws in list(self._rooms.get(room, [])):
            try:
                await ws.send_json(payload)
            except Exception:
                dead.append(ws)
        for ws in dead:
            self.disconnect(ws, room)

    async def broadcast_detection(self, tenant_id: str, detection: dict):
        await self.broadcast(tenant_id, {"type": "detection", "data": detection})

    async def broadcast_alert(self, tenant_id: str, alert: dict):
        await self.broadcast(tenant_id, {"type": "alert", "data": alert})


manager = ConnectionManager()
