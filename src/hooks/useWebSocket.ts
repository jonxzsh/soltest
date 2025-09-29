"use client";

import { env } from "@/env.js";
import type {
  UseWebSocketReturn,
  WebsocketCoin,
  WebSocketStatus,
} from "@/types/websocket";
import { WebSocketMessageSchema } from "@/types/zod-schemas";
import { useCallback, useEffect, useRef, useState } from "react";

const getCoinMetadata = async (
  uri: string,
): Promise<WebsocketCoin["retrievedMetadata"] | null> => {
  try {
    const response = await fetch(uri);
    const data: unknown = await response.json();
    if (!data || typeof data !== "object") return null;
    const record = data as Record<string, unknown>;
    return {
      description:
        typeof record.description === "string" ? record.description : undefined,
      imageUrl: typeof record.image === "string" ? record.image : undefined,
      createdOn:
        typeof record.createdOn === "string" ? record.createdOn : undefined,
      twitter: typeof record.twitter === "string" ? record.twitter : undefined,
      website: typeof record.website === "string" ? record.website : undefined,
    };
  } catch (e) {
    console.log("[getCoinMetadata] Error fetching coin metadata:", e);
    return null;
  }
};

export const useWebSocket = (): UseWebSocketReturn => {
  const [status, setStatus] = useState<WebSocketStatus>("disconnected");
  const [messages, setMessages] = useState<WebsocketCoin[]>([]);
  const [error, setError] = useState<string | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectAttemptsRef = useRef(0);
  const maxReconnectAttempts = 5;
  const reconnectDelay = 3000; // 3 seconds

  const connect = useCallback(() => {
    try {
      setStatus("connecting");
      setError(null);

      const ws = new WebSocket(env.NEXT_PUBLIC_WEBSOCKET);
      wsRef.current = ws;

      ws.onopen = () => {
        console.log("WebSocket connected");
        setStatus("connected");
        reconnectAttemptsRef.current = 0;
      };

      ws.onmessage = async (event: MessageEvent<string>) => {
        try {
          const rawData: unknown = JSON.parse(event.data);

          const validatedMessage = WebSocketMessageSchema.parse(rawData);
          console.log("Received valid message:", validatedMessage);

          const metadata = await getCoinMetadata(validatedMessage.uri);
          const constructedCoin: WebsocketCoin = {
            ...validatedMessage,
            retrievedMetadata: {
              ...metadata,
            },
          };
          console.log("Constructed coin:", constructedCoin);

          setMessages((prev) => [...prev, constructedCoin]);
        } catch (err) {
          console.error("Invalid message format received:", err);
          console.error("Raw message data:", event.data);
        }
      };

      ws.onclose = (event: CloseEvent) => {
        console.log("WebSocket disconnected:", event.code, event.reason);
        setStatus("disconnected");
        wsRef.current = null;

        if (
          event.code !== 1000 &&
          reconnectAttemptsRef.current < maxReconnectAttempts
        ) {
          reconnectAttemptsRef.current += 1;
          console.log(
            `Attempting to reconnect... (${reconnectAttemptsRef.current}/${maxReconnectAttempts})`,
          );

          reconnectTimeoutRef.current = setTimeout(() => {
            connect();
          }, reconnectDelay);
        } else if (reconnectAttemptsRef.current >= maxReconnectAttempts) {
          setError("Maximum reconnection attempts reached");
          setStatus("error");
        }
      };

      ws.onerror = (error: Event) => {
        console.error("WebSocket error:", error);
        setError("WebSocket connection error");
        setStatus("error");
      };
    } catch (err) {
      console.error("Failed to create WebSocket connection:", err);
      setError("Failed to create WebSocket connection");
      setStatus("error");
    }
  }, []);

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }

    if (wsRef.current) {
      wsRef.current.close(1000, "Intentional disconnect");
      wsRef.current = null;
    }

    setStatus("disconnected");
  }, []);

  const reconnect = useCallback(() => {
    disconnect();
    reconnectAttemptsRef.current = 0;
    setTimeout(connect, 100);
  }, [connect, disconnect]);

  useEffect(() => {
    connect();

    return () => {
      disconnect();
    };
  }, [connect, disconnect]);

  return {
    status,
    messages,
    error,
    reconnect,
  };
};
