import { auth } from "@clerk/nextjs/server";

import { Sidebar } from "@/components/sidebar";
import { Topbar } from "@/components/topbar";
import { RecurringProcessor } from "@/features/recurring/components/recurring-processor";
import { CommandMenu } from "@/components/command-menu";
import { WelcomeDialog } from "@/features/onboarding/components/welcome-dialog";

type Props = {
  children: React.ReactNode;
};

export default async function DashboardLayout({ children }: Readonly<Props>) {
  // Redirige a /sign-in si no hay sesión
  await auth.protect();

  return (
    <div className="min-h-full flex-1">
      <RecurringProcessor />
      <CommandMenu />
      <WelcomeDialog />
      <Sidebar />
      <div className="flex min-h-full flex-col lg:pl-64 print:pl-0">
        <Topbar />
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 lg:px-8 lg:py-8 print:p-0">
          {children}
        </main>
      </div>
    </div>
  );
}
