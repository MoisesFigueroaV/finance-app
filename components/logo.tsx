import Link from "next/link";
import { Wallet } from "lucide-react";

import { cn } from "@/lib/utils";

type Props = {
  className?: string;
};

export const Logo = ({ className }: Props) => {
  return (
    <Link href="/" className={cn("flex items-center gap-2.5", className)}>
      <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
        <Wallet className="size-4" />
      </span>
      <span className="text-lg font-semibold tracking-tight">Finance</span>
    </Link>
  );
};
