import { CheckCircle2 } from "lucide-react";

import { APP_NAME } from "@/lib/brand";
import type { MessageKey } from "@/lib/i18n";
import { getTranslations } from "@/lib/i18n/server";
import { BrandMark } from "@/components/brand-mark";
import { LanguageToggle } from "@/components/language-toggle";

type Props = {
  title: MessageKey;
  description: MessageKey;
  children: React.ReactNode;
};

const HIGHLIGHTS: MessageKey[] = [
  "See income, expenses and savings at a glance",
  "Import bank statements from CSV",
  "Organize spending by account and category",
];

export const AuthLayout = async ({ title, description, children }: Props) => {
  const t = await getTranslations();

  return (
    <div className="grid min-h-screen flex-1 grid-cols-1 lg:grid-cols-2">
      <div className="relative flex flex-col items-center justify-center gap-8 px-4 py-12">
        <div className="absolute right-4 top-4">
          <LanguageToggle />
        </div>
        <div className="space-y-2 text-center">
          <h1 className="text-3xl font-semibold tracking-tight">{t(title)}</h1>
          <p className="text-sm text-muted-foreground">{t(description)}</p>
        </div>
        {children}
      </div>
      <div className="relative hidden overflow-hidden bg-primary lg:flex lg:flex-col lg:justify-between lg:p-12 text-primary-foreground">
        <div
          aria-hidden
          className="absolute -right-32 -top-32 size-96 rounded-full bg-white/10 blur-3xl"
        />
        <div
          aria-hidden
          className="absolute -bottom-40 -left-20 size-96 rounded-full bg-black/10 blur-3xl"
        />
        <div className="relative flex items-center gap-2.5">
          <BrandMark className="h-8 w-auto text-primary-foreground" cutoutClassName="fill-primary" />
          <span className="text-lg font-semibold">{APP_NAME}</span>
        </div>
        <div className="relative space-y-6">
          <p className="max-w-md text-3xl font-semibold leading-tight tracking-tight">
            {t("Take control of your money with a clear, simple overview.")}
          </p>
          <ul className="space-y-3">
            {HIGHLIGHTS.map((item) => (
              <li key={item} className="flex items-center gap-2 text-sm text-primary-foreground/85">
                <CheckCircle2 className="size-4" />
                {t(item)}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs text-primary-foreground/60">
          © {new Date().getFullYear()} {APP_NAME}
        </p>
      </div>
    </div>
  );
};
