"use client";

import { useState } from "react";
import { HelpCircle, Menu, Search } from "lucide-react";
import { ClerkLoaded, ClerkLoading, UserButton } from "@clerk/nextjs";

import { Logo } from "@/components/logo";
import { Navigation } from "@/components/navigation";
import { ThemeToggle } from "@/components/theme-toggle";
import { LanguageToggle } from "@/components/language-toggle";
import { useCommandMenu } from "@/features/command/use-command-menu";
import { useOnboarding } from "@/features/onboarding/use-onboarding";
import { useI18n } from "@/providers/i18n-provider";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

export const Topbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const commandMenu = useCommandMenu();
  const openGuide = useOnboarding((state) => state.openWelcome);
  const { t } = useI18n();

  return (
    <header className="print:hidden! sticky top-0 z-20 flex h-16 items-center gap-3 border-b bg-background/80 px-4 backdrop-blur-md supports-backdrop-filter:bg-background/60 lg:px-8">
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetTrigger
          render={
            <Button variant="ghost" size="icon" className="lg:hidden" aria-label={t("Open menu")} />
          }
        >
          <Menu />
        </SheetTrigger>
        <SheetContent side="left" className="w-72 bg-sidebar p-0">
          <SheetHeader className="h-16 justify-center px-6">
            <SheetTitle render={<div />}>
              <Logo />
            </SheetTitle>
          </SheetHeader>
          <div className="px-3">
            <Navigation onNavigate={() => setIsOpen(false)} />
          </div>
        </SheetContent>
      </Sheet>

      <Logo className="lg:hidden" />

      <button
        type="button"
        onClick={() => commandMenu.setOpen(true)}
        className="ml-auto hidden h-9 w-full max-w-xs items-center gap-2 rounded-lg border bg-card px-3 text-sm text-muted-foreground transition-colors hover:bg-muted sm:flex lg:ml-0"
      >
        <Search className="size-4" />
        {t("Search…")}
        <kbd className="ml-auto rounded border bg-muted px-1.5 py-0.5 text-[10px] font-medium">⌘K</kbd>
      </button>

      <div className="ml-auto flex items-center gap-2 sm:ml-0 lg:ml-auto">
        <Button
          variant="ghost"
          size="icon"
          className="sm:hidden"
          aria-label={t("Search")}
          onClick={() => commandMenu.setOpen(true)}
        >
          <Search />
        </Button>
        <LanguageToggle />
        <Button
          variant="ghost"
          size="icon"
          aria-label={t("How the app works")}
          title={t("How the app works")}
          onClick={openGuide}
        >
          <HelpCircle />
        </Button>
        <ThemeToggle />
        <ClerkLoaded>
          <UserButton />
        </ClerkLoaded>
        <ClerkLoading>
          <Skeleton className="size-7 rounded-full" />
        </ClerkLoading>
      </div>
    </header>
  );
};
