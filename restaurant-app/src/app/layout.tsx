import type { Metadata } from "next";
import "./globals.css";
import { SiteNav } from "@/components/site/nav";
import { SiteFooter } from "@/components/site/footer";

export const metadata: Metadata = {
  title: "Ember & Saffron — Modern Indian Fine Dining",
  description:
    "Ember & Saffron is a modern Indian kitchen built around live-fire tandoor cooking and heritage spice. Reserve a table or explore the menu.",
};

export default function RootLayout({
  children,
}: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col bg-void text-bone font-body">
        <SiteNav />

        <main className="flex-1">
          {children}
        </main>

        <SiteFooter />
      </body>
    </html>
  );
}