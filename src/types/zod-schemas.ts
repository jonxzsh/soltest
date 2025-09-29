import { isAddressValid } from "@/lib/sol-utils";
import z from "zod";

export const transactionSchema = z.object({
  amount: z.string(),
  recipientAddress: z
    .string()
    .refine(isAddressValid, { message: "Invalid recipient address" }),
});

export const WebSocketMessageSchema = z.object({
  name: z.string(),
  symbol: z.string(),
  uri: z.string().url(),
  mint: z.string(),
});
