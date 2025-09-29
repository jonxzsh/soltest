"use client";

import { Button } from "@/components/ui/button";
import { env } from "@/env";
import { address, createSolanaRpc } from "@solana/kit";
import { useWallet } from "@solana/wallet-adapter-react";
import { LAMPORTS_PER_SOL } from "@solana/web3.js";
import { Check, Copy } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";

const rpc = createSolanaRpc(env.NEXT_PUBLIC_RPC_URL);

type WalletBalanceProps = {
  refreshKey?: number | string;
};

const WalletBalance = ({ refreshKey }: WalletBalanceProps) => {
  const [balance, setBalance] = useState<number>(0);
  const [copied, setCopied] = useState<boolean>(false);
  const { publicKey } = useWallet();

  const walletAddress = publicKey ? address(publicKey.toBase58()) : null;

  useEffect(() => {
    if (!walletAddress) return;
    const fetchBalance = async () => {
      try {
        const { value: lamports } = await rpc.getBalance(walletAddress).send();
        setBalance(Number(lamports) / LAMPORTS_PER_SOL);
      } catch (err) {
        console.error("Failed to fetch balance:", err);
      }
    };
    void fetchBalance();
  }, [walletAddress, refreshKey]);

  const handleCopyAddress = async () => {
    try {
      if (!walletAddress) return;
      await navigator.clipboard.writeText(walletAddress.toString());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1200);
    } catch (error) {
      console.error("Failed to copy address:", error);
    }
  };

  const formattedBalance = new Intl.NumberFormat(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 6,
  }).format(balance || 0);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <Image
            src="/_assets/sol.webp"
            alt="Solana"
            width={28}
            height={28}
            className="rounded-sm"
            priority
          />
          <CardTitle className="text-base">SOL balance</CardTitle>
        </div>
        <CardDescription>
          <div className="flex items-center gap-1.5">
            <span
              className="text-muted-foreground truncate font-mono text-xs"
              title={walletAddress?.toString() ?? ""}
            >
              {walletAddress?.toString() ?? ""}
            </span>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              aria-label={copied ? "Copied" : "Copy address"}
              onClick={handleCopyAddress}
            >
              {copied ? (
                <Check className="size-4 text-emerald-500" />
              ) : (
                <Copy className="size-4" />
              )}
            </Button>
          </div>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-semibold">{formattedBalance}</span>
          <span className="text-muted-foreground">SOL</span>
        </div>
      </CardContent>
    </Card>
  );
};

export default WalletBalance;
