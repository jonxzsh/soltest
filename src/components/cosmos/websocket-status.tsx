import type { WebSocketStatus } from "@/types/websocket";
import { Button } from "../ui/button";

const WebsocketStatus = ({
  status,
  onReconnect,
}: {
  status: WebSocketStatus;
  onReconnect: () => void;
}) => {
  return (
    <div className="bg-card flex items-center justify-between rounded-lg p-4">
      <div className="flex items-center space-x-3">
        <div
          className={`h-3 w-3 rounded-full ${
            status === "connected"
              ? "bg-green-500"
              : status === "connecting"
                ? "bg-yellow-500"
                : status === "error"
                  ? "bg-red-500"
                  : "bg-gray-500"
          }`}
        />
        <span className="text-sm font-medium">
          <span className="text-muted-foreground">Status</span>{" "}
          {status.charAt(0).toUpperCase() + status.slice(1)}
        </span>
      </div>
      {(status === "disconnected" || status === "error") && (
        <Button size="sm" variant="outline" onClick={() => onReconnect()}>
          Reconnect
        </Button>
      )}
    </div>
  );
};

export default WebsocketStatus;
