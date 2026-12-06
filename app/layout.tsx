import { AppSidebar } from "@/components/app-sidebar";
import { ThemeProvider } from "next-themes";

import Header from "@/components/app-header";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Raleway } from "next/font/google";
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "tickflow", template: "%s · tickflow" },
  description:
    "Project and ticket tracker for the Swarthmore College Computer Society.",
};

const raleway = Raleway({
  subsets: ["latin"],
  variable: "--font-sans",
});

export default function Layout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-svh" suppressHydrationWarning>
      <head />
      <body
        className={`${raleway.variable} flex h-svh flex-col bg-background text-foreground font-sans [--app-header-height:3.75rem]`}
      >
        <ThemeProvider attribute="class" defaultTheme="system">
          <Header />
          <div className="h-[calc(100svh-var(--app-header-height))] overflow-hidden">
            <SidebarProvider
              defaultOpen={true}
              className="h-full min-h-0 overflow-hidden [--sidebar-mobile-offset:var(--app-header-height)] [--sidebar-mobile-height:calc(100svh-var(--app-header-height))]"
            >
              <AppSidebar />
              <SidebarInset className="min-h-0 h-full">
                {/* The sidebar is an off-canvas sheet on small screens. */}
                <div className="flex items-center gap-2 border-b px-3 py-1.5 md:hidden">
                  <SidebarTrigger />
                  <span className="text-sm font-medium">Menu</span>
                </div>
                <div className="h-full min-h-0 overflow-y-auto">
                  <div className="flex min-h-full">{children}</div>
                </div>
              </SidebarInset>
            </SidebarProvider>
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
