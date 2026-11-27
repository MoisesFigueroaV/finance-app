import Link from "next/link";

import { cn } from "@/lib/utils";
import { APP_NAME } from "@/lib/brand";
import { BrandMark } from "@/components/brand-mark";

type Props = {
  className?: string;
};

export const Logo = ({ className }: Props) => {
  return (
    <Link href="/" className={cn("flex items-center gap-2", className)}>
      <BrandMark className="h-7 w-auto text-primary" />
      <span className="text-lg font-semibold tracking-tight">{APP_NAME}</span>
    </Link>
  );
};
