"use client";

import { useEffect, useRef, useState } from "react";
import { DataMode, WS_BASE } from "@/lib/api";

export interface StreamTick {
  symbol: string;
  price: number;
  volume: number;
  timestamp: string;
  mode: DataMode;
}

type StreamStatus = "connecting" | "connected" | "reconnecting" | "disconnected";

export function useMarketStream(symbols: string[], speed = 10) {
  const [ticks, setTicks] = useState<Record<string, StreamTick>>({});
  const [status, setStatus] = useState<StreamStatus>("connecting");
  const [lastTimestamp, setLastTimestamp] = useState<string | null>(null);
  const [streamMode, setStreamMode] = useState<DataMode>("REPLAY");
  const retryRef = useRef(0);
  const symbolKey = symbols.join(",");

  useEffect(() => {
    if (!symbolKey) return;
    let active = true;
    let ws: WebSocket | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let pingTimer: ReturnType<typeof setInterval> | null = null;

    const connect = () => {
      if (!active) return;
      setStatus(retryRef.current > 0 ? "reconnecting" : "connecting");

      const url = `${WS_BASE}/ws/market?symbols=${encodeURIComponent(symbolKey)}&speed=${speed}`;
      ws = new WebSocket(url);

      ws.onopen = () => {
        if (!active) return;
        retryRef.current = 0;
        setStatus("connected");
        pingTimer = setInterval(() => {
          if (ws && ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: "ping" }));
          }
        }, 12000);
      };

      ws.onmessage = (event) => {
        if (!active) return;
        try {
          const msg = JSON.parse(event.data) as {
            type: string;
            data?: StreamTick;
            mode?: DataMode;
            timestamp?: string;
          };
          if (msg.type === "tick" && msg.data) {
            const tick = msg.data;
            setTicks((prev) => ({
              ...prev,
              [tick.symbol]: tick,
            }));
            setLastTimestamp(tick.timestamp);
            setStreamMode(tick.mode);
          } else if (msg.type === "heartbeat" && msg.mode) {
            setStreamMode(msg.mode);
          }
        } catch {
          // Ignore malformed frames
        }
      };

      ws.onclose = () => {
        if (pingTimer) clearInterval(pingTimer);
        if (!active) return;
        setStatus("reconnecting");
        const delayMs = Math.min(1000 * 2 ** retryRef.current, 15000);
        retryRef.current += 1;
        reconnectTimer = setTimeout(connect, delayMs);
      };

      ws.onerror = () => {
        ws?.close();
      };
    };

    connect();

    return () => {
      active = false;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      if (pingTimer) clearInterval(pingTimer);
      ws?.close();
      setStatus("disconnected");
    };
  }, [symbolKey, speed]);

  return { ticks, status, lastTimestamp, streamMode };
}
