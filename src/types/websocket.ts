export interface WebSocketMessage {
  name: string;
  symbol: string;
  uri: string;
  mint: string;
}

export type WebSocketStatus =
  | "connecting"
  | "connected"
  | "disconnected"
  | "error";

export interface UseWebSocketReturn {
  status: WebSocketStatus;
  messages: WebSocketMessage[];
  error: string | null;
  reconnect: () => void;
}

export interface WebsocketCoin {
  name: string;
  symbol: string;
  uri: string;
  mint: string;
  retrievedMetadata?: {
    description?: string;
    imageUrl?: string;
    createdOn?: string;
    twitter?: string;
    website?: string;
  };
}
