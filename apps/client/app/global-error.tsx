"use client";

import { Geist } from "next/font/google";
import "./globals.css";
import { Button } from "@/components/ui/button";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
});

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  const errorMessage =
    error.message?.trim() || "An unexpected error occurred. Please try again.";

  return (
    <html lang="en" className={`h-dvh ${geist.variable} dark`}>
      <body className="h-full overflow-hidden">
        <div className="flex min-h-screen w-full flex-col items-center justify-center p-6 text-center">
          <div className="max-w-md space-y-4">
            <h2 className="text-xl font-bold tracking-tight">
              Something went wrong
            </h2>
            <p className="text-base text-muted-foreground">{errorMessage}</p>
            <div>
              <Button variant="default" size="lg" onClick={reset}>
                Try again
              </Button>
            </div>
          </div>
        </div>
      </body>
    </html>
  );
}
