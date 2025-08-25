"use client";

import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";
import useWebSocket from "@/hooks/useWebsocket";
import { TokenData, WebSocketStatus } from "@/types";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import TokenTable from "./token-table";

export default function Home() {
  const ws = useWebSocket("ws://127.0.0.1:8080/connect");

  const [tokens, setTokens] = useState<TokenData[]>([]);
  const [status, setStatus] = useState<WebSocketStatus>("disconnected");

  useEffect(() => {
    ws.onOpen(() => {
      toast.success("WebSocket connection established");
    });

    ws.onClose(() => {
      toast.info("WebSocket connection closed");
    });

    ws.onError((error) => {
      console.error("WebSocket error:", error);
      toast.error(`WebSocket error check the console for details`);
    });

    ws.onStatusChange((newStatus) => {
      setStatus(newStatus);
    });

    ws.onMessage((data: unknown) => {
      const tokenData = data as TokenData;
      console.log("Received new token:", tokenData);

      setTokens((prevTokens) => {
        return [tokenData, ...prevTokens];
      });
    });

    ws.connect();
  }, [ws]);

  useEffect(() => {
    console.log(tokens);
  }, [tokens]);

  const statusColor: Record<WebSocketStatus, string> = {
    connected: "bg-green-500",
    disconnected: "bg-gray-500",
    connecting: "bg-yellow-500",
    error: "bg-red-500",
  };

  return (
    <div className="w-full min-h-screen px-20">
      <div className="flex w-full flex-row items-center justify-between">
        <div className="w-full">
          <h1 className="text-7xl font-bold">Cosmo</h1>
          <p className="text-3xl mt-4">
            Live feed of newly created Solana tokens
          </p>
        </div>
        <div className="flex justify-end w-full">
          <Tooltip>
            <TooltipTrigger>
              <div
                className={`text-lg capitalize size-6 rounded-full borde border-white/90 ${statusColor[status]}`}
              ></div>
            </TooltipTrigger>
            <TooltipContent side="top">
              <span className="text-lg capitalize">{status}</span>
            </TooltipContent>
          </Tooltip>
        </div>
      </div>
      <div className="w-full mt-30">
        <TokenTable tokens={tokens} />
      </div>
    </div>
  );
}
