"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Maximize2, Minimize2, RotateCw } from "lucide-react";

interface ViewportStageProps {
  children: React.ReactNode;
}

export function requestLandscapeFullscreen(): Promise<void> {
  return (async () => {
    if (typeof document === "undefined") return;
    const el = document.documentElement;
    if (!document.fullscreenElement && el.requestFullscreen) {
      await el.requestFullscreen().catch(() => {});
    }
    const orientation = (
      screen as unknown as {
        orientation?: { lock?: (mode: string) => Promise<void> };
      }
    ).orientation;
    if (orientation?.lock) {
      await orientation.lock("landscape").catch(() => {});
    }
  })();
}

export function FullscreenToggle() {
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const sync = () => setIsFullscreen(Boolean(document.fullscreenElement));
    sync();
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);

  const toggleFullscreen = async () => {
    if (document.fullscreenElement) {
      await document.exitFullscreen().catch(() => {});
    } else {
      await requestLandscapeFullscreen();
    }
  };

  return (
    <button
      type="button"
      onClick={toggleFullscreen}
      aria-label={isFullscreen ? "Thoát toàn màn hình" : "Toàn màn hình"}
      title={isFullscreen ? "Thoát toàn màn hình" : "Toàn màn hình 16:9"}
      className="toy-btn p-2.5 sm:p-3 rounded-2xl border-b-4 bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300 cursor-pointer"
    >
      {isFullscreen ? (
        <Minimize2 className="w-5 h-5" />
      ) : (
        <Maximize2 className="w-5 h-5" />
      )}
    </button>
  );
}

export function ViewportStage({ children }: ViewportStageProps) {
  const [isPortraitMobile, setIsPortraitMobile] = useState(false);
  const [dismissedPrompt, setDismissedPrompt] = useState(false);

  const checkOrientation = useCallback(() => {
    if (typeof window === "undefined") return;
    // Only show portrait rotation overlay on mobile/tablet portrait (< 900px wide)
    const portrait =
      window.innerHeight > window.innerWidth && window.innerWidth < 900;
    setIsPortraitMobile(portrait);
    if (!portrait) {
      setDismissedPrompt(false);
    }
  }, []);

  useEffect(() => {
    checkOrientation();
    window.addEventListener("resize", checkOrientation);
    window.addEventListener("orientationchange", checkOrientation);
    return () => {
      window.removeEventListener("resize", checkOrientation);
      window.removeEventListener("orientationchange", checkOrientation);
    };
  }, [checkOrientation]);

  // Attempt auto-fullscreen on first pointer interaction on touch/mobile devices
  useEffect(() => {
    if (typeof window === "undefined") return;
    const isTouch = "ontouchstart" in window || navigator.maxTouchPoints > 0;
    if (!isTouch) return;

    const handleFirstTap = () => {
      requestLandscapeFullscreen();
      window.removeEventListener("pointerdown", handleFirstTap);
    };
    window.addEventListener("pointerdown", handleFirstTap, { once: true });
    return () => window.removeEventListener("pointerdown", handleFirstTap);
  }, []);

  return (
    <div className="ds-viewport-root">
      {/* Bootstrap + Storybook Design System Stage Container */}
      <div className="ds-stage-shell">
        {/* Subtle decorative clouds & meadow accents (never block pointer or cause overflow) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden z-0"
        >
          <div className="absolute -top-6 left-8 w-28 h-12 rounded-full bg-white/60 blur-[1px]" />
          <div className="absolute top-6 right-16 w-36 h-12 rounded-full bg-white/55 blur-[1px]" />
          <div className="absolute -bottom-8 left-0 right-0 h-14 bg-gradient-to-t from-emerald-200/35 to-transparent" />
        </div>
        {children}
      </div>

      {/* Full-Screen Portrait Rotation Guide Overlay (Mobile Portrait Only) */}
      {isPortraitMobile && !dismissedPrompt && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Hướng dẫn xoay ngang màn hình"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-sky-950/90 backdrop-blur-md p-6"
          style={{
            paddingTop: "max(1.5rem, env(safe-area-inset-top))",
            paddingBottom: "max(1.5rem, env(safe-area-inset-bottom))",
          }}
        >
          <div className="bg-white rounded-[2rem] p-6 max-w-sm w-full text-center shadow-2xl border-4 border-amber-300">
            {/* Animated Phone Illustration Rotating to Landscape */}
            <div className="mx-auto mb-4 w-24 h-24 rounded-3xl bg-sky-100 flex items-center justify-center relative">
              <div className="ds-rotate-phone-anim w-10 h-16 rounded-xl border-4 border-sky-600 bg-white flex flex-col items-center justify-between p-1 shadow-sm">
                <span className="w-3 h-1 rounded-full bg-sky-300" />
                <span className="text-base leading-none">🐰</span>
                <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
              </div>
              <RotateCw className="w-5 h-5 text-amber-500 absolute top-2 right-2" />
            </div>

            <h2 className="text-xl font-black text-slate-800 leading-snug">
              Hãy xoay ngang màn hình để bắt đầu học cùng Thỏ Mây nhé!
            </h2>
            <p className="text-slate-600 font-semibold mt-2 text-sm">
              Xoay ngang điện thoại giúp hình ảnh to rõ, nút bấm vừa tay và không bị che khuất.
            </p>
            <button
              type="button"
              onClick={async () => {
                await requestLandscapeFullscreen();
              }}
              className="ds-toy-btn mt-4 w-full bg-sky-500 hover:bg-sky-400 text-white font-black text-base py-3 px-5 border-0 border-b-4 border-sky-700"
            >
              Bật toàn màn hình &amp; Xoay ngang
            </button>
            <button
              type="button"
              onClick={() => setDismissedPrompt(true)}
              className="mt-3 text-xs font-bold text-slate-400 hover:text-slate-600 underline border-0 bg-transparent cursor-pointer"
            >
              Tạm tiếp tục
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
