"use client";

import CoinCard from "@/components/cosmos/coin-card";
import WebsocketStatus from "@/components/cosmos/websocket-status";
import { Alert } from "@/components/ui/alert";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useWebSocket } from "@/hooks/useWebSocket";

const Page = () => {
  const { status, messages, error, reconnect } = useWebSocket();

  return (
    <div className="w-full max-w-full space-y-6 p-6">
      <WebsocketStatus status={status} onReconnect={reconnect} />

      {error && (
        <Alert className="border-red-500 bg-red-950/20">
          <div className="text-red-400">
            <strong>Connection Error:</strong> {error}
          </div>
        </Alert>
      )}

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold tracking-tight">Coin History</h2>
          <span className="text-sm text-gray-400">
            Tracking {messages.length} coin
            {messages.length !== 1 ? "s" : ""}{" "}
          </span>
        </div>

        {messages.length === 0 ? (
          <Card>
            <CardHeader>
              <CardTitle>No coins tracked yet</CardTitle>
              <CardDescription>
                When a new coin is tracked, it will appear here.
              </CardDescription>
            </CardHeader>
          </Card>
        ) : (
          <div className="max-h-full space-y-3 overflow-y-auto">
            {messages
              .slice()
              .reverse()
              .map((message, index) => (
                <CoinCard key={index} coin={message} />
              ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Page;
