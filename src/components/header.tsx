import { Button } from "@/components/ui/button";
import Link from "next/link";

const Header = () => {
  return (
    <div className="flex w-full max-w-7xl items-center justify-start gap-4 p-4">
      <div className="flex items-center">
        <h2 className="text-2xl font-bold tracking-tight">trialtask app</h2>
      </div>
      <div className="flex items-center gap-2">
        <Link href="/">
          <Button variant="ghost">Cosmo</Button>
        </Link>
        <Link href="/transfer">
          <Button variant="ghost">Transfer</Button>
        </Link>
      </div>
    </div>
  );
};

export default Header;
