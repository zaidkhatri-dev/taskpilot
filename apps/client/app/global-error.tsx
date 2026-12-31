"use client";

import { useEffect } from "react";
import { Geist } from "next/font/google";
import "./globals.css";
import { Button, buttonVariants } from "@/components/ui/button";
import { House, RotateCcw } from "lucide-react";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
});

interface GlobalErrorProps {
  error: unknown;
  retry: () => void;
}

function getErrorDigest(error: unknown): string | undefined {
  if (
    error instanceof Error &&
    "digest" in error &&
    typeof error.digest === "string" &&
    error.digest.trim().length > 0
  ) {
    return error.digest;
  }
  return undefined;
}

export default function GlobalError({ error, retry }: GlobalErrorProps) {
  const digest = getErrorDigest(error);

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en" className={`h-dvh ${geist.variable} dark`}>
      <body className="h-full overflow-hidden">
        <div className="flex min-h-screen w-full flex-col items-center justify-center p-6 text-center">
          <div className="max-w-md space-y-4">
            <h2 className="text-xl font-bold tracking-tight">
              Something went wrong
            </h2>
            <p className="text-base text-muted-foreground">
              An unexpected error occurred. Please try again.
            </p>
            {digest && (
              <p className="text-sm text-muted-foreground">
                Error ID: {digest}
              </p>
            )}
            <div className="flex items-center justify-center gap-3">
              <Button size="lg" onClick={() => retry()}>
                <RotateCcw data-icon="inline-start" />
                Try again
              </Button>

              {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
              <a
                href="/w"
                className={buttonVariants({ variant: "secondary", size: "lg" })}
              >
                <House data-icon="inline-start" />
                Home
              </a>
            </div>
          </div>
        </div>
      </body>
    </html>
  );
}
