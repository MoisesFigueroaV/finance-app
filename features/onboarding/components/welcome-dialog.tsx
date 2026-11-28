"use client";

import { useEffect, useState } from "react";
import {
  ArrowLeftRight,
  Command,
  FileUp,
  HelpCircle,
  Languages,
  PieChart,
  Repeat,
  Tags,
  Target,
  Wallet,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";
import type { MessageKey } from "@/lib/i18n";
import { useI18n } from "@/providers/i18n-provider";
import { BrandMark } from "@/components/brand-mark";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { useOnboarding } from "@/features/onboarding/use-onboarding";

type Point = { icon: LucideIcon; title: MessageKey; text: MessageKey };
type Step = { title: MessageKey; description: MessageKey; points?: Point[] };

const STEPS: Step[] = [
  {
    title: "Welcome to My Finance",
    description:
      "Write down what you earn and spend, see where your money goes and plan ahead. Here's a one-minute tour.",
  },
  {
    title: "The basics",
    description: "Everything in the app is built on three things:",
    points: [
      { icon: Wallet, title: "Accounts", text: "Where your money lives: bank account, card, cash or savings." },
      { icon: Tags, title: "Categories", text: "What you spend on or earn from: food, rent, salary…" },
      {
        icon: ArrowLeftRight,
        title: "Transactions",
        text: "Each income or expense. Positive amounts are income, negative amounts are expenses.",
      },
    ],
  },
  {
    title: "Plan ahead",
    description: "Once you have a few transactions, these help you stay on track:",
    points: [
      { icon: PieChart, title: "Budgets", text: "A monthly limit per category, with a warning when you reach 80%." },
      { icon: Repeat, title: "Recurring", text: "Rent, salary or subscriptions that are added for you on each due date." },
      { icon: Target, title: "Goals", text: "Save for something and see how much to set aside each month." },
    ],
  },
  {
    title: "Handy tips",
    description: "A few things that save time:",
    points: [
      { icon: FileUp, title: "Import CSV", text: "Load your bank statement from Transactions instead of typing it." },
      { icon: Command, title: "Search", text: "Press ⌘K (Ctrl+K on Windows) to find anything. Press N to add a transaction." },
      { icon: Languages, title: "Language", text: "Switch between English and Spanish with the button at the top." },
      { icon: HelpCircle, title: "Help", text: "Open this guide again anytime with the ? button." },
    ],
  },
];

/** Recorrido de bienvenida: se abre solo la primera vez y con el botón "?" */
export const WelcomeDialog = () => {
  const { t } = useI18n();
  const { isWelcomeOpen, openWelcome, closeWelcome } = useOnboarding();
  const [step, setStep] = useState(0);

  // Primera visita: abrir la bienvenida (después de montar, para no chocar con el render del servidor)
  useEffect(() => {
    if (!useOnboarding.getState().welcomeSeen) {
      openWelcome();
    }
  }, [openWelcome]);

  const current = STEPS[step];
  const isFirst = step === 0;
  const isLast = step === STEPS.length - 1;

  const close = () => {
    closeWelcome();
    setStep(0);
  };

  return (
    <Dialog open={isWelcomeOpen} onOpenChange={(open) => !open && close()}>
      <DialogContent className="sm:max-w-lg">
        {isFirst && (
          <div className="flex justify-center pt-2">
            <BrandMark className="h-14 w-auto text-primary" />
          </div>
        )}
        <DialogHeader className={cn(isFirst && "text-center sm:text-center")}>
          <DialogTitle className="text-xl">{t(current.title)}</DialogTitle>
          <DialogDescription>{t(current.description)}</DialogDescription>
        </DialogHeader>

        {current.points && (
          <ul className="space-y-3">
            {current.points.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-3 rounded-xl border bg-muted/30 p-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Icon className="size-4" />
                </span>
                <div className="space-y-0.5">
                  <p className="text-sm font-medium">{t(title)}</p>
                  <p className="text-sm text-muted-foreground">{t(text)}</p>
                </div>
              </li>
            ))}
          </ul>
        )}

        <div className="flex justify-center gap-1.5" aria-hidden>
          {STEPS.map((_, index) => (
            <span
              key={index}
              className={cn(
                "h-1.5 rounded-full bg-muted-foreground/25 transition-all",
                index === step ? "w-5 bg-primary" : "w-1.5",
              )}
            />
          ))}
        </div>

        <DialogFooter className="gap-2 sm:justify-between">
          <Button variant="ghost" onClick={isFirst ? close : () => setStep(step - 1)}>
            {isFirst ? t("Skip") : t("Back")}
          </Button>
          <Button onClick={isLast ? close : () => setStep(step + 1)}>
            {isLast ? t("Get started") : isFirst ? t("Show me around") : t("Continue")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
