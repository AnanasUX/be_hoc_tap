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
    const portrait =
      window.innerHeight > window.innerWidth && window.innerWidth < 900;
    setIsPortraitMobile(portrait);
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
      {/* Bootstrap + Design System Stage Container */}
      <div className="ds-stage-shell">
        {children}
      </div>

      {/* Friendly Portrait-to-Landscape Prompt on Mobile */}
      {isPortraitMobile && !dismissedPrompt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-sky-900/75 backdrop-blur-md p-6">
          <div className="bg-white rounded-[2rem] p-6 max-w-sm w-full text-center shadow-2xl border-4 border-amber-300">
            <div className="mx-auto mb-4 w-20 h-20 rounded-3xl bg-sky-100 flex items-center justify-center text-sky-600 animate-bounce">
              <RotateCw className="w-10 h-10" />
            </div>
            <h2 className="text-2xl font-black text-slate-800">
              Xoay ngang màn hình nhé!
            </h2>
            <p className="text-slate-600 font-semibold mt-2 text-sm">
              Bé Vui Học thiết kế chuẩn 16:9 để hình ảnh to, rõ và dễ chạm nhất
              khi xoay ngang toàn màn hình.
            </p>
            <button
              type="button"
              onClick={async () => {
                await requestLandscapeFullscreen();
                setDismissedPrompt(true);
              }}
              className="toy-btn mt-5 w-full rounded-2xl bg-sky-500 hover:bg-sky-400 text-white font-black text-base py-3.5 px-5 border-b-4 border-sky-700 cursor-pointer"
            >
              Bật toàn màn hình & Xoay ngang
            </button>
            <button
              type="button"
              onClick={() => setDismissedPrompt(true)}
              className="mt-3 text-xs font-bold text-slate-400 hover:text-slate-600 underline cursor-pointer"
            >
              Tiếp tục ở màn hình dọc
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
