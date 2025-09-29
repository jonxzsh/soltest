"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { env } from "@/env";
import {
  address,
  airdropFactory,
  createSolanaRpc,
  createSolanaRpcSubscriptions,
  lamports,
} from "@solana/kit";
import { useWallet } from "@solana/wallet-adapter-react";
import * as React from "react";

function deriveWsEndpoint(httpEndpoint: string): string {
  try {
    const url = new URL(httpEndpoint);
    url.protocol = url.protocol.replace("http", "ws");
    return url.toString();
  } catch {
    return httpEndpoint.replace(/^http/, "ws");
  }
}

export function AirdropDevnet({ onSuccess }: { onSuccess?: () => void }) {
  const { publicKey, connected } = useWallet();
  const [loading, setLoading] = React.useState(false);
  const [message, setMessage] = React.useState<string | null>(null);

  const httpEndpoint = env.NEXT_PUBLIC_RPC_URL;
  const wsEndpoint =
    env.NEXT_PUBLIC_RPC_WS_URL ?? deriveWsEndpoint(httpEndpoint);

  const handleAirdrop = async () => {
    if (!connected || !publicKey) {
      setMessage("Connect a wallet first.");
      return;
    }

    setLoading(true);
    setMessage(null);

    try {
      const rpc = createSolanaRpc(httpEndpoint);
      const rpcSubscriptions = createSolanaRpcSubscriptions(wsEndpoint);
      const recipientAddress = address(publicKey.toBase58());
      console.log("recipientAddress", recipientAddress);

      await airdropFactory({ rpc, rpcSubscriptions })({
        recipientAddress,
        lamports: lamports(1_000_000_000n),
        commitment: "confirmed",
      });

      const { value } = await rpc.getBalance(recipientAddress).send();
      const newBalanceSol = Number(value) / 1_000_000_000;
      setMessage(
        `Airdropped 1 SOL. New balance ~ ${newBalanceSol.toLocaleString(undefined, { maximumFractionDigits: 4 })} SOL`,
      );
      onSuccess?.();
    } catch (e) {
      const errMsg = (e as Error)?.message ?? "Airdrop failed";
      setMessage(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="max-w-md">
      <CardHeader>
        <CardTitle>Get Devnet SOL</CardTitle>
        <CardDescription>
          Request a 1 SOL airdrop to your connected wallet.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex w-full flex-col gap-3">
          <Button
            onClick={handleAirdrop}
            disabled={!connected || !publicKey || loading}
            className="w-full"
          >
            {loading ? "Requesting…" : "Airdrop 1 SOL (devnet)"}
          </Button>
          {message && (
            <div className="text-muted-foreground text-sm">{message}</div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export default AirdropDevnet;
