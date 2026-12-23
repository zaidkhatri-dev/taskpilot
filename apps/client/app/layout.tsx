import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toast";
import { ScrollArea } from "@/components/ui/scroll-area";
import { QueryProvider } from "@/providers/QueryProvider";
import { Analytics } from "@vercel/analytics/next";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
});

export const metadata: Metadata = {
  /**
   * title.template lets nested page.tsx exports set just their own title
   * e.g. export const metadata = { title: "Dashboard" }
   * → renders as "Dashboard | TaskPilot" in the browser tab.
   * title.default is the fallback used when a route has no metadata export.
   */
  title: {
    template: "%s | TaskPilot",
    default:
      "TaskPilot - Multi-user, multi-workspace Kanban project management",
  },
  description:
    "TaskPilot is a multi-user, multi-workspace Kanban board project management app with issue tracking, team collaboration, and role-based workspaces.",

  /**
   * OpenGraph — controls the link preview card on Slack, LinkedIn, iMessage, etc.
   * Next.js auto-detects app/opengraph-image.* as the image when present.
   */
  openGraph: {
    title: "TaskPilot",
    description:
      "TaskPilot is a multi-user, multi-workspace Kanban board project management app with issue tracking, team collaboration, and role-based workspaces.",
    siteName: "TaskPilot",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/banner.webp",
        alt: "TaskPilot Banner",
      },
    ],
  },

  /**
   * Twitter / X card — separate from OG; controls how the link appears on X.
   * "summary_large_image" shows a wide card with the OG image.
   */
  twitter: {
    card: "summary_large_image",
    title: "TaskPilot",
    description:
      "TaskPilot is a multi-user, multi-workspace Kanban board project management app with issue tracking, team collaboration, and role-based workspaces.",
    images: ["/banner.webp"],
  },

  /**
   * Robots — controls search engine crawling and indexing.
   * "index, follow" is the default but making it explicit avoids
   * accidental de-indexing from inherited parent layouts.
   */
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`h-full ${geist.variable} dark`}>
      <body className="h-full overflow-hidden">
        <QueryProvider>
          <ScrollArea className="h-full w-full">{children}</ScrollArea>
          <Toaster timeout={3000} />
        </QueryProvider>
        <Analytics />
      </body>
    </html>
  );
}
