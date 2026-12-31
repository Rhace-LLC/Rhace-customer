import { useEffect, useRef, useState } from "react";
import type { Order, OrderStatus } from "@/api-services/order.service";

export type LiveEvent =
  | { type: "order_status_snapshot"; data: Order[] }
  | {
      type: "order_status_updated";
      data: {
        order_id: number;
        /** null for a newly created order */
        old_status: OrderStatus | null;
        new_status: OrderStatus;
        order: Order;
      };
    }
  | { type: "dining_group_snapshot"; data: Order[] }
  | {
      type: "dining_group_order";
      action: "order_created" | "items_updated" | "order_confirmed" | "status_updated";
      data: Order;
    };

const MAX_FAILURES = 5;
const MAX_DELAY = 30_000;

/**
 * Keeps a WebSocket to `url` open (null = closed). Reconnects with backoff, and
 * gives up after a few attempts that never deliver a message (e.g. the server
 * rejects the session) until the tab is shown again or the device comes online.
 * `connected` is true once the server has sent something, so callers can keep
 * polling at full rate until then.
 */
export function useLiveSocket(url: string | null, onMessage: (event: LiveEvent) => void) {
  const [connected, setConnected] = useState(false);
  const onMessageRef = useRef(onMessage);
  useEffect(() => {
    onMessageRef.current = onMessage;
  });

  useEffect(() => {
    if (!url) return;

    let socket: WebSocket | null = null;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let failures = 0;
    let stopped = false;

    const connect = () => {
      clearTimeout(timer);
      if (stopped || socket) return;

      const ws = new WebSocket(url);
      socket = ws;

      ws.onmessage = ({ data }) => {
        if (stopped) return;
        let event: LiveEvent;
        try {
          event = JSON.parse(data);
        } catch {
          return;
        }
        failures = 0;
        setConnected(true);
        onMessageRef.current(event);
      };

      ws.onclose = () => {
        if (stopped) return;
        socket = null;
        setConnected(false);
        failures += 1;
        if (failures >= MAX_FAILURES) return; // resumed by `wake`
        const delay = Math.min(1000 * 2 ** (failures - 1), MAX_DELAY);
        timer = setTimeout(connect, delay + Math.random() * 500);
      };
    };

    const wake = () => {
      if (document.visibilityState !== "visible" || socket) return;
      failures = 0;
      connect();
    };

    document.addEventListener("visibilitychange", wake);
    window.addEventListener("online", wake);
    connect();

    return () => {
      stopped = true;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", wake);
      window.removeEventListener("online", wake);
      socket?.close();
      setConnected(false);
    };
  }, [url]);

  return { connected };
}
