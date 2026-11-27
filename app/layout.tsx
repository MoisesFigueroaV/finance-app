import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { esMX } from "@clerk/localizations";
import { Inter } from "next/font/google";
import { shadcn } from "@clerk/ui/themes";
import "./globals.css";

import { APP_NAME } from "@/lib/brand";
import { getLanguage, getTranslations } from "@/lib/i18n/server";
import { Toaster } from "@/components/ui/sonner";
import { I18nProvider } from "@/providers/i18n-provider";
import { QueryProvider } from "@/providers/query-provider";
import { SheetProvider } from "@/providers/sheet-provider";
import { ThemeProvider } from "@/providers/theme-provider";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

/** URL pública para las imágenes al compartir (NEXT_PUBLIC_APP_URL o el dominio de Vercel) */
const siteUrl =
  process.env.NEXT_PUBLIC_APP_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();
  const description = t("Track your income, expenses, budgets and goals in one place.");

  return {
    metadataBase: new URL(siteUrl),
    applicationName: APP_NAME,
    title: {
      default: APP_NAME,
      template: `%s · ${APP_NAME}`,
    },
    description,
    openGraph: {
      type: "website",
      siteName: APP_NAME,
      title: APP_NAME,
      description,
    },
    twitter: {
      card: "summary_large_image",
      title: APP_NAME,
      description,
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const lang = await getLanguage();

  return (
    <ClerkProvider
      appearance={{ theme: shadcn }}
      localization={lang === "es" ? esMX : undefined}
    >
      <html lang={lang} className={`${inter.variable} h-full`} suppressHydrationWarning>
        <body className="min-h-full flex flex-col font-sans antialiased">
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            <I18nProvider initialLanguage={lang}>
              <QueryProvider>
                <SheetProvider />
                <Toaster richColors closeButton />
                {children}
              </QueryProvider>
            </I18nProvider>
          </ThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
