"use client";

import { useCallback } from "react";
import clsx from "clsx";
import { ChatKitPanel, type FactAction } from "@/components/ChatKitPanel";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useTheme } from "@/contexts/ThemeContext";
import { useAuth } from "@/contexts/AuthContext";
import { AuthForm } from "@/components/AuthForm";

export default function App() {
  const scheme = useTheme((state) => state.scheme);
  const setScheme = useTheme((state) => state.setScheme);
  const { isAuthenticated, isLoading, signOut, user } = useAuth();

  const handleWidgetAction = useCallback(async (action: FactAction) => {
    if (process.env.NODE_ENV !== "production") {
      console.info("[ChatKitPanel] widget action", action);
    }
  }, []);

  const handleResponseEnd = useCallback(() => {
    if (process.env.NODE_ENV !== "production") {
      console.debug("[ChatKitPanel] response end");
    }
  }, []);

  if (isLoading) {
    return (
      <main className={clsx(
        "flex min-h-screen flex-col items-center justify-center transition-colors duration-300",
        scheme === "dark" ? "bg-slate-950" : "bg-slate-100"
      )}>
        <div className="flex flex-col items-center gap-4">
          <svg
            className={clsx(
              "animate-spin h-8 w-8",
              scheme === "dark" ? "text-slate-400" : "text-slate-600"
            )}
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            ></circle>
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            ></path>
          </svg>
          <div className={clsx(
            "text-sm",
            scheme === "dark" ? "text-slate-400" : "text-slate-600"
          )}>Loading...</div>
        </div>
      </main>
    );
  }

  if (!isAuthenticated) {
    return <AuthForm />;
  }

  const mainClass = clsx(
    "flex min-h-screen flex-col transition-colors duration-300",
    scheme === "dark" ? "bg-slate-950" : "bg-slate-100"
  );

  const headerClass = clsx(
    "sticky top-0 z-30 w-full border-b shadow-sm transition-colors duration-300",
    scheme === "dark"
      ? "border-slate-800 bg-slate-900"
      : "border-slate-200 bg-white"
  );

  return (
    <main className={mainClass}>
      <div className="w-full flex-1 flex flex-col">
        {/* Professional header with user info */}
        <div className={headerClass}>
          <div className="flex items-center justify-between px-6 py-4">
            <div className="flex items-center gap-3">
              <div className={clsx(
                "w-8 h-8 rounded-full flex items-center justify-center",
                scheme === "dark" ? "bg-slate-100" : "bg-slate-900"
              )}>
                <span className={clsx(
                  "text-sm font-semibold",
                  scheme === "dark" ? "text-slate-900" : "text-white"
                )}>
                  {user?.email?.[0]?.toUpperCase() || "U"}
                </span>
              </div>
              {user && (
                <div className="flex flex-col">
                  <span className={clsx(
                    "text-sm font-medium",
                    scheme === "dark" ? "text-slate-100" : "text-slate-900"
                  )}>
                    {user.email}
                  </span>
                  <span className={clsx(
                    "text-xs",
                    scheme === "dark" ? "text-slate-400" : "text-slate-500"
                  )}>
                    Active session
                  </span>
                </div>
              )}
            </div>
            <div className="flex items-center gap-3">
              <ThemeToggle />
              <button
                onClick={signOut}
                className={clsx(
                  "inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-semibold shadow-sm transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 active:scale-[0.98]",
                  scheme === "dark"
                    ? "bg-slate-100 text-slate-900 hover:bg-slate-200 focus-visible:ring-slate-400"
                    : "bg-slate-900 text-white hover:bg-slate-800 focus-visible:ring-slate-500"
                )}
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>

        {/* Main chat panel with embedded widgets */}
        <div className="flex flex-1 min-h-0">
          <div className="flex-1 flex">
        <ChatKitPanel
          theme={scheme}
          onWidgetAction={handleWidgetAction}
          onResponseEnd={handleResponseEnd}
          onThemeRequest={setScheme}
        />
          </div>
        </div>
      </div>
    </main>
  );
}
