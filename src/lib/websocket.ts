import { WebSocketCallbacks, WebSocketConfig, WebSocketStatus } from "@/types";

export class WebSocketManager<T> {
  private ws: WebSocket | null = null;
  private config: WebSocketConfig;
  private callbacks: WebSocketCallbacks<T>;
  private status: WebSocketStatus = "disconnected";

  constructor(config: WebSocketConfig, callbacks: WebSocketCallbacks<T> = {}) {
    this.config = {
      ...config,
    };
    this.callbacks = callbacks;
  }

  public connect() {
    if (this.ws?.readyState === WebSocket.OPEN) {
      console.warn("WebSocket is already connected");
      return;
    }

    this.setStatus("connecting");

    try {
      this.ws = new WebSocket(this.config.url);
      this.setupEventListeners();
    } catch (error) {
      console.error("Failed to create WebSocket connection:", error);
      this.setStatus("error");
      this.callbacks.onError?.(error as Event);
    }
  }

  public isConnected(): boolean {
    return this.status === "connected";
  }

  public onMessage(callback: (data: T) => void): this {
    this.callbacks.onMessage = callback;
    return this;
  }

  public onOpen(callback: () => void): this {
    this.callbacks.onOpen = callback;
    return this;
  }

  public onClose(callback: (event: CloseEvent) => void): this {
    this.setStatus("disconnected");
    this.callbacks.onClose = callback;
    return this;
  }

  public onError(callback: (error: Event) => void): this {
    this.setStatus("error");
    this.callbacks.onError = callback;
    return this;
  }

  public onStatusChange(callback: (status: WebSocketStatus) => void): this {
    this.callbacks.onStatusChange = callback;
    return this;
  }

  private setupEventListeners(): void {
    if (!this.ws) return;

    this.ws.onopen = (event) => {
      console.log("WebSocket connected");
      this.setStatus("connected");
      this.callbacks.onOpen?.();
    };

    this.ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data) as T;
        this.callbacks.onMessage?.(data);
      } catch (error) {
        console.error("Failed to parse WebSocket message:", error);
        // Still call onMessage with raw data if JSON parsing fails
        this.callbacks.onMessage?.(event.data as T);
      }
    };

    this.ws.onclose = (event) => {
      console.log(`WebSocket disconnected: ${event.code} - ${event.reason}`);
      this.setStatus("disconnected");
      this.callbacks.onClose?.(event);

      // Could add a re-connect logic here, but keeping it minimal for now
    };

    this.ws.onerror = (event) => {
      console.error("WebSocket error:", event);
      this.setStatus("error");
      this.callbacks.onError?.(event);
    };
  }

  private setStatus(status: WebSocketStatus): void {
    if (this.status !== status) {
      this.status = status;
      this.callbacks.onStatusChange?.(status);
    }
  }
}
