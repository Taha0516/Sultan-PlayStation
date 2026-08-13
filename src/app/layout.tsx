import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "MenuQR - Cafeteria System",
  description: "A specialized QR-based pre-ordering system for school and office cafeterias.",
};

import { AuthProvider } from "@/context/AuthContext";
import { NotificationProvider } from "@/context/NotificationContext";
import { LanguageProvider } from "@/context/LanguageContext";
import { cookies } from "next/headers";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const locale = cookieStore.get("NEXT_LOCALE")?.value || "ar";
  const dir = locale === "ar" ? "rtl" : "ltr";

  return (
    <html lang={locale} dir={dir}>
      <body className={`${inter.className} bg-background text-foreground`}>
        <LanguageProvider initialLanguage={locale as "ar" | "en"}>
          <AuthProvider>
            <NotificationProvider>
              <div className="flex flex-col min-h-screen">
                <main className="flex-1 overflow-x-hidden pb-20 sm:pb-4">
                  {children}
                </main>
              </div>
            </NotificationProvider>
          </AuthProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
