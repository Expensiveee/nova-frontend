export type WebSocketStatus =
  | "connecting"
  | "connected"
  | "disconnected"
  | "error";

export interface WebSocketConfig {
  url: string;
}

export interface WebSocketCallbacks<T> {
  onMessage?: (data: T) => void;
  onOpen?: () => void;
  onClose?: (event: CloseEvent) => void;
  onError?: (error: Event) => void;
  onStatusChange?: (status: WebSocketStatus) => void;
}

export interface TokenData {
  name: string;
  symbol: string;
  uri: string;
  mint: string;
  metadata: {
    description: string;
    image: string;
  };
}
