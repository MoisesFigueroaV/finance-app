"use client";

import { useUser } from "@clerk/nextjs";

export const WelcomeMsg = () => {
  const { user, isLoaded } = useUser();
  const name = isLoaded ? user?.firstName : null;

  return (
    <div className="space-y-1">
      <h1 className="text-2xl font-semibold tracking-tight">
        Welcome back{name ? `, ${name}` : ""} 👋
      </h1>
      <p className="text-sm text-muted-foreground">
        Here&apos;s your financial overview.
      </p>
    </div>
  );
};
