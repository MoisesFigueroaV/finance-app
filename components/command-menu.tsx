"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeftRight,
  CornerDownLeft,
  Moon,
  Plus,
  Search,
  Tags,
  Wallet,
  type LucideIcon,
} from "lucide-react";

import { routes } from "@/components/navigation";
import { useCommandMenu } from "@/features/command/use-command-menu";
import { useNewTransaction } from "@/features/transactions/hooks/use-new-transaction";
import { useOpenTransaction } from "@/features/transactions/hooks/use-open-transaction";
import { useNewAccount } from "@/features/accounts/hooks/use-new-account";
import { useOpenAccount } from "@/features/accounts/hooks/use-open-account";
import { useNewCategories } from "@/features/categories/hooks/use-new-categories";
import { useOpenCategories } from "@/features/categories/hooks/use-open-categories";
import { useRecurringSheet } from "@/features/recurring/hooks/use-recurring-sheet";
import { useGoalSheet } from "@/features/goals/hooks/use-goal-sheet";
import { useGetAccounts } from "@/features/accounts/api/use-get-accounts";
import { useGetCategories } from "@/features/categories/api/use-get-categories";
import { useFormat } from "@/features/settings/hooks/use-format";
import { useI18n } from "@/providers/i18n-provider";

import { client } from "@/lib/hono";
import { cn, convertAmountFromMiliunits } from "@/lib/utils";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

type Item = {
  id: string;
  group: string;
  label: string;
  hint?: string;
  icon: LucideIcon;
  keywords?: string;
  run: () => void;
};

const isTypingTarget = (target: EventTarget | null) => {
  const el = target as HTMLElement | null;
  return !!el && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName));
};

/** Todas las transacciones del usuario, solo cuando la paleta está abierta. */
const useSearchableTransactions = (enabled: boolean) =>
  useQuery({
    enabled,
    queryKey: ["transactions", { from: "", to: "", accountId: "", scope: "command" }],
    staleTime: 60_000,
    queryFn: async () => {
      const response = await client.api.transactions.$get({ query: {} });
      if (!response.ok) throw new Error("Failed to fetch transactions");
      const { data } = await response.json();
      return data;
    },
  });

export const CommandMenu = () => {
  const router = useRouter();
  const { isOpen, setOpen, toggle } = useCommandMenu();
  const { resolvedTheme, setTheme } = useTheme();
  const { money, date } = useFormat();
  const { t } = useI18n();

  const newTransaction = useNewTransaction();
  const openTransaction = useOpenTransaction();
  const newAccount = useNewAccount();
  const openAccount = useOpenAccount();
  const newCategory = useNewCategories();
  const openCategory = useOpenCategories();
  const recurringSheet = useRecurringSheet();
  const goalSheet = useGoalSheet();

  const { data: accounts = [] } = useGetAccounts();
  const { data: categories = [] } = useGetCategories();
  const { data: transactions = [] } = useSearchableTransactions(isOpen);

  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);

  // Atajos globales: ⌘K / Ctrl+K y "/" abren la paleta; "n" crea una transacción
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        toggle();
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey || isTypingTarget(e.target)) return;
      if (e.key === "/") {
        e.preventDefault();
        setOpen(true);
      } else if (e.key === "n" && !useCommandMenu.getState().isOpen) {
        e.preventDefault();
        newTransaction.onOpen();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [toggle, setOpen, newTransaction]);

  const close = () => {
    setOpen(false);
    setQuery("");
    setActive(0);
  };

  const run = (fn: () => void) => () => {
    close();
    fn();
  };

  const items = useMemo<Item[]>(() => {
    const base: Item[] = [
      ...routes.map((r) => ({
        id: `nav-${r.href}`,
        group: t("Go to"),
        label: t(r.label),
        icon: r.icon,
        run: run(() => router.push(r.href)),
      })),
      { id: "new-tx", group: t("Create"), label: t("New transaction"), hint: "N", icon: Plus, run: run(newTransaction.onOpen) },
      { id: "new-account", group: t("Create"), label: t("New account"), icon: Plus, run: run(newAccount.onOpen) },
      { id: "new-category", group: t("Create"), label: t("New category"), icon: Plus, run: run(newCategory.onOpen) },
      { id: "new-recurring", group: t("Create"), label: t("New recurring transaction"), icon: Plus, run: run(() => recurringSheet.onOpen()) },
      { id: "new-goal", group: t("Create"), label: t("New savings goal"), icon: Plus, run: run(() => goalSheet.onOpen()) },
      {
        id: "theme",
        group: t("Preferences"),
        label: resolvedTheme === "dark" ? t("Switch to light theme") : t("Switch to dark theme"),
        keywords: "theme dark light mode tema oscuro claro",
        icon: Moon,
        run: run(() => setTheme(resolvedTheme === "dark" ? "light" : "dark")),
      },
    ];

    const q = query.trim().toLowerCase();
    if (!q) return base;

    const matches = (text: string) => text.toLowerCase().includes(q);

    const filtered = base.filter((item) => matches(`${item.group} ${item.label} ${item.keywords ?? ""}`));

    const accountItems: Item[] = accounts
      .filter((a) => matches(a.name))
      .slice(0, 5)
      .map((a) => ({
        id: `account-${a.id}`,
        group: t("Accounts"),
        label: a.name,
        icon: Wallet,
        run: run(() => openAccount.onOpen(a.id)),
      }));

    const categoryItems: Item[] = categories
      .filter((c) => matches(c.name))
      .slice(0, 5)
      .map((c) => ({
        id: `category-${c.id}`,
        group: t("Categories"),
        label: c.name,
        icon: Tags,
        run: run(() => openCategory.onOpen(c.id)),
      }));

    const transactionItems: Item[] = transactions
      .filter((tx) => matches(`${tx.payee} ${tx.notes ?? ""} ${tx.category ?? ""}`))
      .slice(0, 8)
      .map((tx) => ({
        id: `tx-${tx.id}`,
        group: t("Transactions"),
        label: tx.payee,
        hint: `${date(tx.date, "PP")} · ${money(convertAmountFromMiliunits(tx.amount))}`,
        icon: ArrowLeftRight,
        run: run(() => openTransaction.onOpen(tx.id)),
      }));

    return [...filtered, ...accountItems, ...categoryItems, ...transactionItems];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, accounts, categories, transactions, resolvedTheme, money, date, t]);

  const safeActive = Math.min(active, Math.max(items.length - 1, 0));

  useEffect(() => {
    listRef.current
      ?.querySelector(`[data-index="${safeActive}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [safeActive]);

  const onInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => (items.length ? (Math.min(i, items.length - 1) + 1) % items.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (items.length ? (Math.min(i, items.length - 1) - 1 + items.length) % items.length : 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      items[safeActive]?.run();
    }
  };

  let lastGroup = "";

  return (
    <Dialog open={isOpen} onOpenChange={(open) => (open ? setOpen(true) : close())}>
      <DialogContent showCloseButton={false} className="top-[15%] translate-y-0 gap-0 overflow-hidden p-0 sm:max-w-xl">
        <DialogTitle className="sr-only">{t("Search and commands")}</DialogTitle>
        <div className="flex items-center gap-2 border-b px-3">
          <Search className="size-4 shrink-0 text-muted-foreground" />
          <input
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={onInputKeyDown}
            placeholder={t("Search transactions, accounts, pages…")}
            role="combobox"
            aria-expanded
            aria-controls="command-list"
            aria-activedescendant={items[safeActive] ? `command-${items[safeActive].id}` : undefined}
            className="h-12 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          <kbd className="rounded border bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">ESC</kbd>
        </div>
        <div ref={listRef} id="command-list" role="listbox" className="max-h-96 overflow-y-auto p-2">
          {items.length === 0 && (
            <p className="py-8 text-center text-sm text-muted-foreground">{t("No results for “{query}”.", { query })}</p>
          )}
          {items.map((item, index) => {
            const showGroup = item.group !== lastGroup;
            lastGroup = item.group;
            const Icon = item.icon;

            return (
              <div key={item.id}>
                {showGroup && (
                  <p className="px-2 pt-2 pb-1 text-xs font-medium text-muted-foreground">{item.group}</p>
                )}
                <div
                  id={`command-${item.id}`}
                  role="option"
                  aria-selected={index === safeActive}
                  data-index={index}
                  onMouseMove={() => setActive(index)}
                  onClick={item.run}
                  className={cn(
                    "flex cursor-default items-center gap-3 rounded-md px-2 py-2 text-sm",
                    index === safeActive && "bg-accent text-accent-foreground",
                  )}
                >
                  <Icon className="size-4 shrink-0 text-muted-foreground" />
                  <span className="truncate">{item.label}</span>
                  {item.hint && (
                    <span className="ml-auto shrink-0 text-xs text-muted-foreground tabular-nums">{item.hint}</span>
                  )}
                  {index === safeActive && !item.hint && (
                    <CornerDownLeft className="ml-auto size-3.5 text-muted-foreground" />
                  )}
                </div>
              </div>
            );
          })}
        </div>
        <div className="flex items-center gap-4 border-t bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
          <span><kbd className="font-sans">↑↓</kbd> {t("navigate")}</span>
          <span><kbd className="font-sans">↵</kbd> {t("open")}</span>
          <span className="ml-auto"><kbd className="font-sans">N</kbd> {t("new transaction")} · <kbd className="font-sans">/</kbd> {t("search")}</span>
        </div>
      </DialogContent>
    </Dialog>
  );
};
