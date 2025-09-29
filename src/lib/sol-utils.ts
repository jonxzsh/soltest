import { PublicKey } from "@solana/web3.js";

export const isAddressValid = (a: string) => {
  try {
    new PublicKey(a);
    return true;
  } catch {
    return false;
  }
};
