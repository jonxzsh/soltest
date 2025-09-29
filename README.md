# Setup Instructions

To setup this app, set the following environment variables in `.env`

```
NEXT_PUBLIC_WEBSOCKET="" #ws:// for localhost, wss:// for deployed
NEXT_PUBLIC_RPC_URL="" #http:// if localhost without SSL, otherwise https://
NEXT_PUBLIC_RPC_WS_URL=""  #ws:// for localhost, wss:// for deployed
```

You may need to [install pnpm](https://pnpm.io/installation) if you don't have it already.

And then run the following commands:

```
pnpm i
pnpm run build
```

# Starting application

Ensure the required Go webhook is online, and run the following command to start the app:

```
pnpm run start
```
