import { ExternalLinkIcon } from "lucide-react";
import Link from "next/link";
import { Alert, AlertDescription, AlertTitle } from "../ui/alert";
import { Button } from "../ui/button";

const TransactionSuccess = ({ signature }: { signature: string }) => {
  return (
    <Alert variant="success" className="mb-8">
      <AlertTitle>Transaction Success</AlertTitle>
      <AlertDescription>
        Your transaction has been successfully sent{" "}
        <Link
          href={`https://explorer.solana.com/tx/${signature}?cluster=devnet`}
          target="_blank"
        >
          <Button variant="outline" size="sm" type="button">
            <ExternalLinkIcon className="size-3" /> Track on Devnet Explorer
          </Button>
        </Link>
      </AlertDescription>
    </Alert>
  );
};

export default TransactionSuccess;
