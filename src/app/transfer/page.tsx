"use client";

import { AirdropDevnet } from "@/components/transfer/airdrop-devnet";
import SendButton from "@/components/transfer/send-button";
import SolAmountInput from "@/components/transfer/sol-amount-input";
import TransactionSuccess from "@/components/transfer/transaction-success";
import WalletBalance from "@/components/transfer/wallet-balance";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { type TransactionButtonStatus } from "@/types/types";
import { transactionSchema } from "@/types/zod-schemas";
import { zodResolver } from "@hookform/resolvers/zod";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import {
  LAMPORTS_PER_SOL,
  PublicKey,
  SystemProgram,
  Transaction,
} from "@solana/web3.js";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { type z } from "zod";

const Page = () => {
  const [status, setStatus] = useState<TransactionButtonStatus>("idle");
  const [lastSuccessSignature, setLastSuccessSignature] = useState<
    string | null
  >(null);
  const [refreshNonce, setRefreshNonce] = useState(0);

  const { connection } = useConnection();
  const { publicKey, connected, sendTransaction } = useWallet();

  const form = useForm<z.infer<typeof transactionSchema>>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      amount: "1",
      recipientAddress: "",
    },
  });

  const onSubmit = async (values: z.infer<typeof transactionSchema>) => {
    setLastSuccessSignature(null);
    if (!publicKey) {
      form.setError("root", { message: "Wallet not connected" });
      return;
    }

    const lamports = parseFloat(values.amount) * LAMPORTS_PER_SOL;

    try {
      const tx = new Transaction().add(
        SystemProgram.transfer({
          fromPubkey: publicKey,
          toPubkey: new PublicKey(values.recipientAddress),
          lamports,
        }),
      );

      setStatus("awaiting-user-confirmation");
      const signature = await sendTransaction(tx, connection);

      setStatus("confirming");
      await connection.confirmTransaction(signature, "processed");
      console.log("Transaction SUCCESS:", signature);

      setStatus("success");
      setLastSuccessSignature(signature);
      setRefreshNonce((n) => n + 1);
      setTimeout(() => {
        setStatus("idle");
      }, 3000);
    } catch (e) {
      console.error("Error sending transaction:", e);
      form.setError("root", { message: "Error sending transaction" });
      setStatus("idle");
    }
  };

  const formIsValid = form.formState.isValid;

  if (!connected) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Wallet not connected</CardTitle>
          <CardDescription>
            Please connect your wallet to continue.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <WalletMultiButton />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid items-start gap-6 sm:grid-cols-2">
      <Card className="max-w-md">
        <CardHeader>
          <CardTitle>Send Transfer</CardTitle>
          <CardDescription>Send SOL to a recipient address</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
              {lastSuccessSignature && (
                <TransactionSuccess signature={lastSuccessSignature} />
              )}
              {form.formState.errors.root && (
                <Alert variant="destructive">
                  <AlertTitle>Transcation Failed</AlertTitle>
                  <AlertDescription>
                    This transaction failed, please try again.
                  </AlertDescription>
                </Alert>
              )}

              <FormField
                control={form.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Amount</FormLabel>
                    <FormControl>
                      <SolAmountInput
                        value={field.value}
                        onChange={field.onChange}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="recipientAddress"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Recipient Address</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <SendButton status={status} disabled={!formIsValid} />
            </form>
          </Form>
        </CardContent>
      </Card>
      <div className="flex max-w-md flex-col gap-4">
        <AirdropDevnet onSuccess={() => setRefreshNonce((n) => n + 1)} />
        <WalletBalance refreshKey={refreshNonce} />
      </div>
    </div>
  );
};

export default Page;
