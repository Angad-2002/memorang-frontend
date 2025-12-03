"use client";

import { useState, useEffect } from "react";
import clsx from "clsx";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { ThemeToggle } from "@/components/ThemeToggle";

export function AuthForm() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { signIn, signUp } = useAuth();
  const scheme = useTheme((state) => state.scheme);

  // Fade in animation on mount
  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 50);
    return () => clearTimeout(timer);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validate passwords match for sign up
    if (isSignUp && password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    // Validate password length
    if (isSignUp && password.length < 6) {
      setError("Password must be at least 6 characters long");
      return;
    }

    setIsLoading(true);

    try {
      if (isSignUp) {
        await signUp(email, password);
      } else {
        await signIn(email, password);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleMode = () => {
    setIsSignUp(!isSignUp);
    setError(null);
    setEmail("");
    setPassword("");
    setConfirmPassword("");
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  const containerClass = clsx(
    "flex min-h-screen items-center justify-center px-4 py-8 transition-colors duration-300 sm:px-6",
    scheme === "dark" ? "bg-slate-950" : "bg-slate-100"
  );

  const cardClass = clsx(
    "w-full max-w-md space-y-6 rounded-2xl shadow-sm p-6 transition-all duration-500 sm:space-y-8 sm:p-8",
    scheme === "dark" ? "bg-slate-900" : "bg-white",
    mounted
      ? "opacity-100 translate-y-0 scale-100"
      : "opacity-0 translate-y-4 scale-95"
  );

  const titleClass = clsx(
    "text-center text-2xl font-bold transition-all duration-300 sm:text-3xl",
    scheme === "dark" ? "text-slate-100" : "text-slate-900",
    mounted ? "opacity-100" : "opacity-0"
  );

  const subtitleClass = clsx(
    "mt-2 text-center text-sm transition-all duration-300 delay-75 sm:text-base",
    scheme === "dark" ? "text-slate-400" : "text-slate-600",
    mounted ? "opacity-100" : "opacity-0"
  );

  const labelClass = clsx(
    "block text-sm font-medium transition-colors",
    scheme === "dark" ? "text-slate-300" : "text-slate-700"
  );

  const inputClass = clsx(
    "mt-1 block w-full rounded-md border px-3 py-2 transition-all duration-200",
    "focus:outline-none focus:ring-1",
    scheme === "dark"
      ? "border-slate-600 bg-slate-800 text-slate-100 placeholder-slate-500 focus:border-slate-400 focus:ring-slate-400"
      : "border-slate-300 bg-white text-slate-900 placeholder-slate-400 focus:border-slate-500 focus:ring-slate-500"
  );

  const buttonClass = clsx(
    "w-full rounded-lg px-4 py-2 text-sm font-semibold shadow-sm transition-all duration-200",
    "focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 active:scale-[0.98]",
    scheme === "dark"
      ? "bg-slate-100 text-slate-900 hover:bg-slate-200 focus-visible:ring-slate-400"
      : "bg-slate-900 text-white hover:bg-slate-800 focus-visible:ring-slate-500"
  );

  const toggleButtonClass = clsx(
    "text-sm font-semibold transition-colors",
    scheme === "dark"
      ? "text-slate-300 hover:text-slate-100"
      : "text-slate-600 hover:text-slate-900"
  );

  return (
    <div className={containerClass}>
      {/* Theme toggle button - top right, adjusted for mobile */}
      <div className="absolute top-4 right-4 sm:top-6 sm:right-6">
        <ThemeToggle />
      </div>

      <div className={cardClass}>
        <div className="transition-all duration-300">
          <h2 className={titleClass}>
            {isSignUp ? "Sign Up" : "Sign In"}
          </h2>
          <p className={subtitleClass}>
            {isSignUp
              ? "Create an account to get started"
              : "Sign in to your account"}
          </p>
        </div>

        <form className="mt-6 space-y-5 sm:mt-8 sm:space-y-6" onSubmit={handleSubmit}>
          <div
            className={clsx(
              "transition-all duration-300",
              error
                ? "max-h-20 opacity-100 translate-y-0 mb-4"
                : "max-h-0 opacity-0 -translate-y-2 overflow-hidden"
            )}
          >
            <div className={clsx(
              "rounded-md p-4",
              scheme === "dark" ? "bg-red-900/20" : "bg-red-50"
            )}>
              <p className={clsx(
                "text-sm",
                scheme === "dark" ? "text-red-200" : "text-red-800"
              )}>{error}</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="transition-all duration-300">
              <label htmlFor="email" className={labelClass}>
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClass}
                placeholder="you@example.com"
              />
            </div>

            <div className="transition-all duration-300">
              <label htmlFor="password" className={labelClass}>
                Password
              </label>
              <div className="relative mt-1">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={isSignUp ? "new-password" : "current-password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={clsx(inputClass, "pr-10")}
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className={clsx(
                    "absolute inset-y-0 right-0 flex items-center pr-3 transition-colors",
                    scheme === "dark"
                      ? "text-slate-400 hover:text-slate-300"
                      : "text-slate-400 hover:text-slate-600"
                  )}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <svg
                      className="h-5 w-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                      />
                    </svg>
                  ) : (
                    <svg
                      className="h-5 w-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                      />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {isSignUp && (
              <div className="transition-all duration-300">
                <label htmlFor="confirmPassword" className={labelClass}>
                  Confirm Password
                </label>
                <div className="relative mt-1">
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    required={isSignUp}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className={clsx(inputClass, "pr-10")}
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className={clsx(
                      "absolute inset-y-0 right-0 flex items-center pr-3 transition-colors",
                      scheme === "dark"
                        ? "text-slate-400 hover:text-slate-300"
                        : "text-slate-400 hover:text-slate-600"
                    )}
                    aria-label={
                      showConfirmPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showConfirmPassword ? (
                      <svg
                        className="h-5 w-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                        />
                      </svg>
                    ) : (
                      <svg
                        className="h-5 w-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                        />
                      </svg>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>

          <div>
            <button
              type="submit"
              disabled={isLoading}
              className={clsx(
                buttonClass,
                "flex justify-center items-center py-2.5",
                isLoading && "opacity-50 cursor-not-allowed"
              )}
            >
              <span
                className={`transition-all duration-200 ${
                  isLoading ? "opacity-0" : "opacity-100"
                }`}
              >
                {isSignUp ? "Sign Up" : "Sign In"}
              </span>
              {isLoading && (
                <span className="absolute">
                  <svg
                    className="animate-spin h-5 w-5"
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
                </span>
              )}
            </button>
          </div>

          <div className="text-center">
            <button
              type="button"
              onClick={handleToggleMode}
              className={clsx(
                toggleButtonClass,
                "underline-offset-4 hover:underline"
              )}
            >
              {isSignUp
                ? "Already have an account? Sign in"
                : "Don't have an account? Sign up"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

