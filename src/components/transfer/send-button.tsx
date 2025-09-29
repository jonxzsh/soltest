import { type TransactionButtonStatus } from "@/types/types";
import { CheckIcon, Loader2 } from "lucide-react";
import { Button } from "../ui/button";

const SendButton = ({
  status,
  disabled,
}: {
  status: TransactionButtonStatus;
  disabled: boolean;
}) => {
  if (status === "success") {
    return (
      <Button type="submit" className="w-full" disabled={true}>
        <CheckIcon className="size-4" />
        Success
      </Button>
    );
  }

  if (status === "awaiting-user-confirmation") {
    return (
      <Button type="submit" className="w-full" disabled={true}>
        <Loader2 className="size-4 animate-spin" />
        Awaiting User Confirmation
      </Button>
    );
  }

  if (status === "sending") {
    return (
      <Button type="submit" className="w-full" disabled={true}>
        <Loader2 className="size-4 animate-spin" />
        Sending...
      </Button>
    );
  }

  return (
    <Button type="submit" className="w-full" disabled={disabled}>
      Send Transaction
    </Button>
  );
};

export default SendButton;
