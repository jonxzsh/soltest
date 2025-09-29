import { cn } from "@/lib/utils";
import type { WebsocketCoin } from "@/types/websocket";
import { CheckIcon, CopyIcon, TwitterIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import * as React from "react";
import { Badge } from "../ui/badge";

function CoinCardBase({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="coin-card"
      className={cn(
        "bg-card text-card-foreground flex items-center gap-4 rounded-xl border p-4 shadow-sm transition-all hover:shadow-md",
        className,
      )}
      {...props}
    />
  );
}

function CoinCardImage({
  src,
  alt,
  fallback = "🪙",
  className,
  ...props
}: React.ComponentProps<"div"> & {
  src?: string;
  alt: string;
  fallback?: string;
}) {
  const [imgError, setImgError] = React.useState(false);
  const [imgLoading, setImgLoading] = React.useState(true);

  return (
    <div
      data-slot="coin-card-image"
      className={cn(
        "flex h-12 w-12 flex-shrink-0 items-center justify-center overflow-hidden rounded-full bg-gray-700",
        className,
      )}
      {...props}
    >
      {src && !imgError ? (
        <Image
          src={src}
          alt={alt}
          width={48}
          height={48}
          unoptimized
          className={cn(
            "h-full w-full object-cover transition-opacity",
            imgLoading ? "opacity-0" : "opacity-100",
          )}
          onLoadingComplete={() => setImgLoading(false)}
          onError={() => setImgError(true)}
        />
      ) : (
        <span className="text-xl">{fallback}</span>
      )}
    </div>
  );
}

function CoinCardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="coin-card-content"
      className={cn("min-w-0 flex-1 space-y-1", className)}
      {...props}
    />
  );
}

function CoinCardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="coin-card-header"
      className={cn("flex items-start justify-between gap-2", className)}
      {...props}
    />
  );
}

function CoinCardTitle({ className, ...props }: React.ComponentProps<"h3">) {
  return (
    <h3
      data-slot="coin-card-title"
      className={cn(
        "truncate leading-tight font-semibold text-white",
        className,
      )}
      {...props}
    />
  );
}

function CoinCardSymbol({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="coin-card-symbol"
      className={cn(
        "rounded-md bg-gray-800 px-2 py-1 text-sm font-medium text-gray-400",
        className,
      )}
      {...props}
    />
  );
}

function CoinCardDescription({
  className,
  ...props
}: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="coin-card-description"
      className={cn("line-clamp-2 text-sm text-gray-400", className)}
      {...props}
    />
  );
}

function CoinCardMeta({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="coin-card-meta"
      className={cn(
        "mt-2 flex items-center gap-2 text-xs text-gray-500",
        className,
      )}
      {...props}
    />
  );
}

function CoinCardActions({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="coin-card-actions"
      className={cn("flex flex-shrink-0 items-center gap-2", className)}
      {...props}
    />
  );
}

function CopyableMintAddress({
  mintAddress,
  className,
}: {
  mintAddress: string;
  className?: string;
}) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(mintAddress);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (err) {
      console.error("Failed to copy mint address:", err);
    }
  };

  return (
    <button
      onClick={handleCopy}
      className={cn(
        "group hover:text-primary flex items-center gap-2 font-mono text-xs transition-colors",
        className,
      )}
    >
      <span>
        {mintAddress.slice(0, 8)}...{mintAddress.slice(-8)}
      </span>
      {copied ? (
        <CheckIcon className="size-3 text-green-500" />
      ) : (
        <CopyIcon className="size-3 opacity-50 group-hover:opacity-100" />
      )}
    </button>
  );
}

const CoinCard = ({
  coin,
  className,
  showActions = false,
  actions,
  ...props
}: {
  coin: WebsocketCoin;
  showActions?: boolean;
  actions?: React.ReactNode;
} & React.ComponentProps<"div">) => {
  const hasMetadata = coin.retrievedMetadata;
  const hasDescription = hasMetadata?.description;
  const hasLinks = Boolean(hasMetadata?.twitter ?? hasMetadata?.website);
  const createdOn = hasMetadata?.createdOn;
  const twitterUrl = hasMetadata?.twitter;
  const websiteUrl = hasMetadata?.website;

  return (
    <CoinCardBase className={className} {...props}>
      <CoinCardImage
        src={hasMetadata?.imageUrl}
        alt={`${coin.name} logo`}
        fallback="🪙"
      />

      <CoinCardContent>
        <CoinCardHeader>
          <div className="flex min-w-0 items-center gap-2">
            <CoinCardTitle className="truncate">{coin.name}</CoinCardTitle>
            <Badge variant="secondary">{coin.symbol}</Badge>
          </div>
        </CoinCardHeader>

        {hasDescription && (
          <CoinCardDescription>{hasMetadata.description}</CoinCardDescription>
        )}

        {hasLinks && (
          <CoinCardMeta>
            {createdOn && (
              <Link
                href={createdOn}
                target="_blank"
                rel="noopener noreferrer"
                className="group transition-colors"
              >
                <span className="group-hover:text-muted-foreground">
                  created on
                </span>{" "}
                <span className="group-hover:text-primary">{createdOn}</span>
              </Link>
            )}
            {twitterUrl && (
              <Link
                href={twitterUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-primary transition-colors"
              >
                <div className="flex items-center gap-0.5">
                  <TwitterIcon className="size-4" />
                  Twitter
                </div>
              </Link>
            )}
            {websiteUrl && (
              <Link
                href={websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-primary transition-colors"
              >
                Website
              </Link>
            )}
          </CoinCardMeta>
        )}

        <CoinCardMeta>
          <CopyableMintAddress mintAddress={coin.mint} />
        </CoinCardMeta>
      </CoinCardContent>

      {showActions && actions && <CoinCardActions>{actions}</CoinCardActions>}
    </CoinCardBase>
  );
};

export default CoinCard;

export {
  CoinCardActions,
  CoinCardBase,
  CoinCardContent,
  CoinCardDescription,
  CoinCardHeader,
  CoinCardImage,
  CoinCardMeta,
  CoinCardSymbol,
  CoinCardTitle,
  CopyableMintAddress,
};
