"use client";

import { useEffect, useState } from "react";

type BIPEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

// One shared store so every install button on the page uses the same browser prompt.
let deferred: BIPEvent | null = null;
let installed = false;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());
let wired = false;

function isStandalone() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(display-mode: standalone)").matches || window.matchMedia("(display-mode: window-controls-overlay)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
}

function wire() {
  if (wired || typeof window === "undefined") return;
  wired = true;
  installed = isStandalone();
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferred = e as BIPEvent;
    emit();
  });
  window.addEventListener("appinstalled", () => {
    installed = true;
    deferred = null;
    emit();
  });
}

export type Platform = "ios" | "mac-safari" | "other";

export function detectPlatform(): Platform {
  const ua = navigator.userAgent;
  const iPadOS = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
  if (/iPhone|iPad|iPod/.test(ua) || iPadOS) return "ios";
  if (/Macintosh/.test(ua) && /Safari/.test(ua) && !/Chrome|Chromium|Edg|OPR|Firefox/.test(ua)) return "mac-safari";
  return "other";
}

export function useInstall() {
  const [, tick] = useState(0);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    wire();
    const f = () => tick((n) => n + 1);
    subs.add(f);
    setReady(true);
    f();
    return () => {
      subs.delete(f);
    };
  }, []);
  async function install(): Promise<"prompted" | "manual"> {
    if (deferred) {
      const ev = deferred;
      deferred = null;
      emit();
      await ev.prompt();
      try {
        await ev.userChoice;
      } catch {}
      return "prompted";
    }
    return "manual";
  }
  return { ready, installed, canPrompt: !!deferred, install };
}
