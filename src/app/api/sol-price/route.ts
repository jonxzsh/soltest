import { NextResponse } from "next/server";

const COINGECKO_SOL_PRICE_URL =
  "https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=usd";

export async function GET() {
  try {
    const response = await fetch(COINGECKO_SOL_PRICE_URL, {
      method: "GET",
      next: { revalidate: 10 },
      headers: { Accept: "application/json" },
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: `Upstream error: ${response.status} ${response.statusText}` },
        { status: 502 },
      );
    }

    const data = (await response.json()) as { solana?: { usd?: number } };
    const price = data?.solana?.usd;

    if (typeof price !== "number" || Number.isNaN(price)) {
      return NextResponse.json(
        { error: "Invalid response from CoinGecko" },
        { status: 502 },
      );
    }

    return NextResponse.json({ price });
  } catch (e) {
    return NextResponse.json(
      { error: (e as Error)?.message ?? "Unknown error" },
      { status: 500 },
    );
  }
}
