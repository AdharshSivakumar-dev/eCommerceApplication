"""WebSocket connection manager and routes."""
import json
from typing import Dict, List
from fastapi import APIRouter, WebSocket, WebSocketDisconnect

router = APIRouter(tags=["WebSocket"])


class ConnectionManager:
    """Manages WebSocket connections for real-time updates."""

    def __init__(self):
        # Map order_id -> list of connected websockets
        self.order_connections: Dict[str, List[WebSocket]] = {}
        # List of admin websockets
        self.admin_connections: List[WebSocket] = []

    async def connect_order(self, order_id: str, websocket: WebSocket):
        await websocket.accept()
        if order_id not in self.order_connections:
            self.order_connections[order_id] = []
        self.order_connections[order_id].append(websocket)

    async def connect_admin(self, websocket: WebSocket):
        await websocket.accept()
        self.admin_connections.append(websocket)

    def disconnect_order(self, order_id: str, websocket: WebSocket):
        if order_id in self.order_connections:
            self.order_connections[order_id] = [
                ws for ws in self.order_connections[order_id] if ws != websocket
            ]
            if not self.order_connections[order_id]:
                del self.order_connections[order_id]

    def disconnect_admin(self, websocket: WebSocket):
        self.admin_connections = [
            ws for ws in self.admin_connections if ws != websocket
        ]

    async def broadcast_to_order(self, order_id: str, data: dict):
        """Send status update to all clients watching a specific order."""
        if order_id in self.order_connections:
            dead = []
            for ws in self.order_connections[order_id]:
                try:
                    await ws.send_json(data)
                except Exception:
                    dead.append(ws)
            for ws in dead:
                self.disconnect_order(order_id, ws)

    async def broadcast_to_admin(self, data: dict):
        """Send update to all connected admin clients."""
        dead = []
        for ws in self.admin_connections:
            try:
                await ws.send_json(data)
            except Exception:
                dead.append(ws)
        for ws in dead:
            self.disconnect_admin(ws)


# Singleton connection manager
manager = ConnectionManager()


@router.websocket("/ws/orders/{order_id}")
async def ws_order_tracking(websocket: WebSocket, order_id: str):
    """WebSocket endpoint for tracking a specific order's status updates."""
    await manager.connect_order(order_id, websocket)
    try:
        while True:
            # Keep connection alive, receive any client messages (like ping)
            data = await websocket.receive_text()
            # Echo back as acknowledgment
            if data == "ping":
                await websocket.send_text("pong")
    except WebSocketDisconnect:
        manager.disconnect_order(order_id, websocket)


@router.websocket("/ws/admin")
async def ws_admin_feed(websocket: WebSocket):
    """WebSocket endpoint for admin — streams all order activity."""
    await manager.connect_admin(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            if data == "ping":
                await websocket.send_text("pong")
    except WebSocketDisconnect:
        manager.disconnect_admin(websocket)
