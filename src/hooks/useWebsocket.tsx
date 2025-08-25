"use client";
import { WebSocketManager } from "@/lib/websocket";
import { WebSocketCallbacks, WebSocketStatus } from "@/types";
import { useCallback, useEffect, useRef, useState } from "react";

export default function useWebSocket<T>(url: string) {
  const [status, setStatus] = useState<WebSocketStatus>("disconnected");
  const [error, setError] = useState<string | null>(null);

  const [ws] = useState(() => {
    const config = { url };

    return new WebSocketManager<T>(config);
  });

  const isConnected = status === "connected";

  return ws;
}
