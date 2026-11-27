import Link from "next/link";
import { Compass } from "lucide-react";

import { getTranslations } from "@/lib/i18n/server";
import { buttonVariants } from "@/components/ui/button";

export default async function NotFound() {
  const t = await getTranslations();

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-24 text-center">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <Compass className="size-6" />
      </span>
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">{t("Page not found")}</h1>
        <p className="text-sm text-muted-foreground">
          {t("The page you are looking for doesn't exist or was moved.")}
        </p>
      </div>
      <Link href="/" className={buttonVariants({ className: "h-9" })}>
        {t("Back to overview")}
      </Link>
    </div>
  );
}
