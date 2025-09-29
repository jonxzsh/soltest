"use client";

import { Input } from "@/components/ui/input";
import { useLiveUsdPrice } from "@/hooks/useLiveUsdPrice";
import { cn } from "@/lib/utils";
import Image from "next/image";
import * as React from "react";

type SolAmountInputProps = {
  value: string;
  onChange: (value: string) => void;
  className?: string;
  inputClassName?: string;
  placeholder?: string;
  disabled?: boolean;
  id?: string;
  name?: string;
  "aria-invalid"?: boolean | "true" | "false";
};

export function SolAmountInput({
  value,
  onChange,
  className,
  inputClassName,
  placeholder = "0.00",
  disabled,
  id,
  name,
  ...rest
}: SolAmountInputProps) {
  const parsed = React.useMemo(() => {
    const n = parseFloat(value);
    return Number.isFinite(n) ? n : undefined;
  }, [value]);

  const { usdPrice, usdValue, loading, error } = useLiveUsdPrice(
    parsed ?? undefined,
    10_000,
  );

  const usdDisplayFull = React.useMemo(() => {
    if (usdValue == null) return null;
    return `$${usdValue.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }, [usdValue]);

  const usdDisplay = React.useMemo(() => {
    if (usdValue == null) return null;
    const abs = Math.abs(usdValue);
    const formatter = new Intl.NumberFormat(
      undefined,
      abs >= 1_000_000
        ? { notation: "compact", maximumFractionDigits: 2 }
        : { minimumFractionDigits: 2, maximumFractionDigits: 2 },
    );
    return `$${formatter.format(usdValue)}`;
  }, [usdValue]);

  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-2">
          <Image
            src="/_assets/sol.webp"
            alt="SOL"
            width={20}
            height={20}
            className="h-5 w-5 rounded-sm object-contain opacity-90"
            priority={false}
          />
        </div>
        <Input
          id={id}
          name={name}
          inputMode="decimal"
          pattern="^[0-9]*[.,]?[0-9]*$"
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value.replace(/,/g, "."))}
          className={cn("pl-9", inputClassName)}
          disabled={disabled}
          {...rest}
        />
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
          <span className="text-muted-foreground text-xs tracking-wide uppercase">
            SOL
          </span>
        </div>
      </div>
      <div className="text-muted-foreground flex min-w-0 items-center gap-2 text-xs">
        {error ? (
          <span>USD unavailable</span>
        ) : (
          <>
            <span
              className="min-w-0 flex-1 truncate tabular-nums"
              title={usdDisplayFull ?? undefined}
            >
              {usdValue == null ? (loading ? "Loading…" : "$—") : usdDisplay}
            </span>
            {usdPrice != null && (
              <span className="shrink-0 opacity-70">
                (@ $
                {usdPrice.toLocaleString(undefined, {
                  maximumFractionDigits: 2,
                })}{" "}
                / SOL)
              </span>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default SolAmountInput;
