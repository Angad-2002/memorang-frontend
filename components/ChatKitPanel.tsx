"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChatKit, useChatKit, Widgets } from "@openai/chatkit-react";
import {
  STARTER_PROMPTS,
  PLACEHOLDER_INPUT,
  GREETING,
  getThemeConfig,
  CHATKIT_API_URL,
  CHATKIT_API_DOMAIN_KEY,
} from "@/lib/config";
import { ErrorOverlay } from "./ErrorOverlay";
import type { ColorScheme } from "@/hooks/useColorScheme";
import { getAuthToken } from "@/lib/auth";

export type FactAction = {
  type: "save";
  factId: string;
  factText: string;
};

type ChatKitPanelProps = {
  theme: ColorScheme;
  onWidgetAction: (action: FactAction) => Promise<void>;
  onResponseEnd: () => void;
  onThemeRequest: (scheme: ColorScheme) => void;
};

type ErrorState = {
  script: string | null;
  session: string | null;
  integration: string | null;
  retryable: boolean;
};

const isBrowser = typeof window !== "undefined";
const isDev = process.env.NODE_ENV !== "production";

const createInitialErrors = (): ErrorState => ({
  script: null,
  session: null,
  integration: null,
  retryable: false,
});

export function ChatKitPanel({
  theme,
  onWidgetAction,
  onResponseEnd,
  onThemeRequest,
}: ChatKitPanelProps) {
  const processedFacts = useRef(new Set<string>());
  const chatkitRef = useRef<ReturnType<typeof useChatKit> | null>(null);
  const [errors, setErrors] = useState<ErrorState>(() => createInitialErrors());
  const [isInitializingSession, setIsInitializingSession] = useState(true);
  const isMountedRef = useRef(true);
  const [scriptStatus, setScriptStatus] = useState<
    "pending" | "ready" | "error"
  >(() =>
    isBrowser && window.customElements?.get("openai-chatkit")
      ? "ready"
      : "pending"
  );
  const [widgetInstanceKey, setWidgetInstanceKey] = useState(0);

  const setErrorState = useCallback((updates: Partial<ErrorState>) => {
    setErrors((current) => ({ ...current, ...updates }));
  }, []);

  useEffect(() => {
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!isBrowser) {
      return;
    }

    let timeoutId: number | undefined;

    const handleLoaded = () => {
      if (!isMountedRef.current) {
        return;
      }
      setScriptStatus("ready");
      setErrorState({ script: null });
    };

    const handleError = (event: Event) => {
      console.error("Failed to load chatkit.js for some reason", event);
      if (!isMountedRef.current) {
        return;
      }
      setScriptStatus("error");
      const detail = (event as CustomEvent<unknown>)?.detail ?? "unknown error";
      setErrorState({ script: `Error: ${detail}`, retryable: false });
      setIsInitializingSession(false);
    };

    window.addEventListener("chatkit-script-loaded", handleLoaded);
    window.addEventListener(
      "chatkit-script-error",
      handleError as EventListener
    );

    if (window.customElements?.get("openai-chatkit")) {
      handleLoaded();
    } else if (scriptStatus === "pending") {
      timeoutId = window.setTimeout(() => {
        if (!window.customElements?.get("openai-chatkit")) {
          handleError(
            new CustomEvent("chatkit-script-error", {
              detail:
                "ChatKit web component is unavailable. Verify that the script URL is reachable.",
            })
          );
        }
      }, 5000);
    }

    return () => {
      window.removeEventListener("chatkit-script-loaded", handleLoaded);
      window.removeEventListener(
        "chatkit-script-error",
        handleError as EventListener
      );
      if (timeoutId) {
        window.clearTimeout(timeoutId);
      }
    };
  }, [scriptStatus, setErrorState]);

  useEffect(() => {
    // Using custom backend, mark as ready
    if (isMountedRef.current) {
      setIsInitializingSession(false);
      setErrorState({ session: null, integration: null, retryable: false });
    }
  }, [setErrorState]);

  const handleResetChat = useCallback(() => {
    processedFacts.current.clear();
    if (isBrowser) {
      setScriptStatus(
        window.customElements?.get("openai-chatkit") ? "ready" : "pending"
      );
    }
    setIsInitializingSession(true);
    setErrors(createInitialErrors());
    setWidgetInstanceKey((prev) => prev + 1);
  }, []);

  const handleWidgetAction = useCallback(
    async (
      action: { type: string; payload?: Record<string, unknown> },
      widgetItem: { id: string; widget: Widgets.Card | Widgets.ListView }
    ) => {
      const chatkit = chatkitRef.current;
      if (!chatkit) {
        if (isDev) {
          console.warn("[ChatKitPanel] handleWidgetAction: chatkit not available");
        }
        return;
      }

      if (isDev) {
        console.debug("[ChatKitPanel] handleWidgetAction", {
          actionType: action.type,
          widgetId: widgetItem.id,
          payload: action.payload,
        });
      }

      // Note: This handler only receives actions with handler: "client" in the widget definition.
      // Actions without handler: "client" go directly to the server's action method.
      // 
      // Example: Handle a client-side action (e.g., save_profile)
      // if (action.type === "save_profile") {
      //   const result = await saveProfile(action.payload);
      //   // Optionally invoke a server action after client-side work completes
      //   await chatkit.sendCustomAction(
      //     {
      //       type: "save_profile_complete",
      //       payload: { ...result, user_id: action.payload?.user_id },
      //     },
      //     widgetItem.id
      //   );
      // }

      // For MCQ actions: These are configured as server-handled actions (no handler: "client"),
      // so they go directly to the server. However, if they were client-handled, we could
      // process them here and optionally forward to the server.
      switch (action.type) {
        case "mcq.submit":
        case "mcq.clear":
        case "mcq.next":
        case "mcq.finish":
          // These actions are server-handled, so this code shouldn't normally execute.
          // If you want client-side handling, add handler: "client" to the action in the widget.
          // For now, we'll forward them to the server as a fallback.
          try {
            await chatkit.sendCustomAction(action, widgetItem.id);
            if (isDev) {
              console.debug("[ChatKitPanel] sendCustomAction successful", {
                actionType: action.type,
              });
            }
          } catch (error) {
            console.error("[ChatKitPanel] sendCustomAction failed", error);
          }
          break;
        default:
          // For other widget actions, you can handle them here or pass to onWidgetAction
          if (isDev) {
            console.debug("[ChatKitPanel] unhandled widget action", action.type);
          }
          break;
      }
    },
    []
  );

  // Build upload URL - use full backend URL for file uploads
  // Extract base URL from CHATKIT_API_URL (e.g., "http://localhost:8000/chatkit" -> "http://localhost:8000")
  const uploadUrl = useMemo(() => {
    try {
      const url = new URL(CHATKIT_API_URL);
      const fullUrl = `${url.origin}/files`;
      if (isDev) {
        console.debug("[ChatKitPanel] Upload URL:", fullUrl);
      }
      return fullUrl;
    } catch (e) {
      // Fallback if URL parsing fails
      const fallbackUrl = CHATKIT_API_URL.replace('/chatkit', '') + '/files';
      if (isDev) {
        console.warn("[ChatKitPanel] URL parsing failed, using fallback:", fallbackUrl, e);
      }
      return fallbackUrl;
    }
  }, []);

  // Custom fetch function that adds auth token to requests
  const customFetch = useMemo(() => {
    return async (input: RequestInfo | URL, init?: RequestInit) => {
      const token = getAuthToken();
      const headers = new Headers(init?.headers ?? {});
      
      if (token) {
        headers.set("Authorization", `Bearer ${token}`);
      }
      
      return fetch(input, {
        ...init,
        headers,
      });
    };
  }, []);

  const chatkit = useChatKit({
    api: { 
      url: CHATKIT_API_URL, 
      domainKey: CHATKIT_API_DOMAIN_KEY,
      fetch: customFetch,
      uploadStrategy: uploadUrl
        ? {
            type: "direct" as const,
            uploadUrl: uploadUrl,
          }
        : undefined,
    },
    theme: {
      colorScheme: theme,
      ...getThemeConfig(theme),
    },
    startScreen: {
      greeting: GREETING,
      prompts: STARTER_PROMPTS,
    },
    composer: {
      placeholder: PLACEHOLDER_INPUT,
      attachments: {
        // Enable attachments - now supported with custom backend
        enabled: true,
      },
    },
    threadItemActions: {
      feedback: false,
    },
    widgets: {
      onAction: handleWidgetAction,
    },
    onClientTool: async (invocation: {
      name: string;
      params: Record<string, unknown>;
    }) => {
      if (invocation.name === "switch_theme") {
        const requested = invocation.params.theme;
        if (requested === "light" || requested === "dark") {
          if (isDev) {
            console.debug("[ChatKitPanel] switch_theme", requested);
          }
          onThemeRequest(requested);
          return { success: true };
        }
        return { success: false };
      }

      if (invocation.name === "record_fact") {
        const id = String(invocation.params.fact_id ?? "");
        const text = String(invocation.params.fact_text ?? "");
        if (!id || processedFacts.current.has(id)) {
          return { success: true };
        }
        processedFacts.current.add(id);
        void onWidgetAction({
          type: "save",
          factId: id,
          factText: text.replace(/\s+/g, " ").trim(),
        });
        return { success: true };
      }

      return { success: false };
    },
    onResponseEnd: () => {
      onResponseEnd();
    },
    onResponseStart: () => {
      setErrorState({ integration: null, retryable: false });
    },
    onThreadChange: () => {
      processedFacts.current.clear();
    },
    onError: ({ error }: { error: unknown }) => {
      // Note that Chatkit UI handles errors for your users.
      // Thus, your app code doesn't need to display errors on UI.
      console.error("ChatKit error", error);
    },
  });

  // Store the chatkit instance in ref so we can use it in handleWidgetAction
  chatkitRef.current = chatkit;

  const activeError = errors.session ?? errors.integration;
  const blockingError = errors.script ?? activeError;

  if (isDev) {
    console.debug("[ChatKitPanel] render state", {
      isInitializingSession,
      hasControl: Boolean(chatkit.control),
      scriptStatus,
      hasError: Boolean(blockingError),
    });
  }

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-white transition-colors dark:bg-slate-900">
      <ChatKit
        key={widgetInstanceKey}
        control={chatkit.control}
        className={
          blockingError || isInitializingSession
            ? "pointer-events-none opacity-0"
            : "block h-full w-full touch-pan-y"
        }
      />
      <ErrorOverlay
        error={blockingError}
        fallbackMessage={
          blockingError || !isInitializingSession
            ? null
            : "Loading assistant session..."
        }
        onRetry={blockingError && errors.retryable ? handleResetChat : null}
        retryLabel="Restart chat"
      />
    </div>
  );
}

function extractErrorDetail(
  payload: Record<string, unknown> | undefined,
  fallback: string
): string {
  if (!payload) {
    return fallback;
  }

  const error = payload.error;
  if (typeof error === "string") {
    return error;
  }

  if (
    error &&
    typeof error === "object" &&
    "message" in error &&
    typeof (error as { message?: unknown }).message === "string"
  ) {
    return (error as { message: string }).message;
  }

  const details = payload.details;
  if (typeof details === "string") {
    return details;
  }

  if (details && typeof details === "object" && "error" in details) {
    const nestedError = (details as { error?: unknown }).error;
    if (typeof nestedError === "string") {
      return nestedError;
    }
    if (
      nestedError &&
      typeof nestedError === "object" &&
      "message" in nestedError &&
      typeof (nestedError as { message?: unknown }).message === "string"
    ) {
      return (nestedError as { message: string }).message;
    }
  }

  if (typeof payload.message === "string") {
    return payload.message;
  }

  return fallback;
}
