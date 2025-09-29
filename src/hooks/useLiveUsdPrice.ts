"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

const API_SOL_PRICE_URL = "/api/sol-price";

async function fetchFromCoinGecko(signal?: AbortSignal): Promise<number> {
  const response = await fetch(API_SOL_PRICE_URL, {
    method: "GET",
    cache: "no-store",
    headers: { Accept: "application/json" },
    signal,
  });

  if (!response.ok) {
    throw new Error(
      `CoinGecko request failed: ${response.status} ${response.statusText}`,
    );
  }

  const data = (await response.json()) as {
    price?: number;
    solana?: { usd?: number };
  };
  const price =
    typeof data?.price === "number" ? data.price : data?.solana?.usd;

  if (typeof price !== "number" || Number.isNaN(price)) {
    throw new Error("Invalid CoinGecko response for SOL/USD price");
  }

  return price;
}

export async function fetchSolUsdPrice(options?: {
  signal?: AbortSignal;
}): Promise<number> {
  return fetchFromCoinGecko(options?.signal);
}

export async function getSolUsdValue(
  solAmount: number,
  options?: { signal?: AbortSignal },
): Promise<number> {
  if (typeof solAmount !== "number" || !Number.isFinite(solAmount)) {
    throw new Error("solAmount must be a finite number");
  }
  const price = await fetchFromCoinGecko(options?.signal);
  return solAmount * price;
}

export function useLiveUsdPrice(
  solAmount?: number,
  refreshIntervalMs = 10_000,
) {
  const [usdPrice, setUsdPrice] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);

  const fetchPrice = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);
    setError(null);
    try {
      const price = await fetchFromCoinGecko(controller.signal);
      setUsdPrice(price);
      return price;
    } catch (e: unknown) {
      if (
        e &&
        typeof e === "object" &&
        "name" in e &&
        (e as { name?: string }).name === "AbortError"
      ) {
        return;
      }
      const message =
        e instanceof Error ? e.message : "Failed to load SOL price";
      setError(message);
      throw e;
    } finally {
      setLoading(false);
    }
  }, []);

  const refetch = useCallback(() => fetchPrice(), [fetchPrice]);

  useEffect(() => {
    void fetchPrice();

    let id: number | null = null;
    if (refreshIntervalMs > 0) {
      id = window.setInterval(() => {
        void fetchPrice();
      }, refreshIntervalMs);
    }

    return () => {
      if (id) window.clearInterval(id);
      abortRef.current?.abort();
    };
  }, [fetchPrice, refreshIntervalMs]);

  const usdValue = useMemo(() => {
    if (usdPrice == null) return null;
    if (typeof solAmount !== "number" || !Number.isFinite(solAmount))
      return null;
    return solAmount * usdPrice;
  }, [usdPrice, solAmount]);

  return { usdPrice, usdValue, loading, error, refetch } as const;
}
