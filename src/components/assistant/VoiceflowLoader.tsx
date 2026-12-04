"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    voiceflow?: { chat: { load: (config: Record<string, unknown>) => void } };
  }
}

/**
 * Production assistant: once the client approves, set NEXT_PUBLIC_CHAT_PROVIDER=voiceflow and
 * NEXT_PUBLIC_VOICEFLOW_PROJECT_ID, and the Voiceflow web chat replaces the scripted demo widget
 * on the website and in the portal. Styling is set in Voiceflow's widget settings (violet #6747B3).
 */
export function VoiceflowLoader({ projectId }: { projectId: string }) {
  useEffect(() => {
    if (document.getElementById("voiceflow-widget")) return;
    const script = document.createElement("script");
    script.id = "voiceflow-widget";
    script.type = "text/javascript";
    script.src = "https://cdn.voiceflow.com/widget-next/bundle.mjs";
    script.onload = () =>
      window.voiceflow?.chat.load({
        verify: { projectID: projectId },
        url: "https://general-runtime.voiceflow.com",
        versionID: "production",
      });
    document.body.appendChild(script);
  }, [projectId]);
  return null;
}
