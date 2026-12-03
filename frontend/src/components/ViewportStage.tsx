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

export function ViewportStage({ children }: ViewportStageProps) {
  const [isPortraitMobile, setIsPortraitMobile] = useState(false);
  const [dismissedPrompt, setDismissedPrompt] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const checkOrientation = useCallback(() => {
    if (typeof window === "undefined") return;
    const portrait =
      window.innerHeight > window.innerWidth && window.innerWidth < 900;
    setIsPortraitMobile(portrait);
    setIsFullscreen(Boolean(document.fullscreenElement));
  }, []);

  useEffect(() => {
    checkOrientation();
    window.addEventListener("resize", checkOrientation);
    window.addEventListener("orientationchange", checkOrientation);
    document.addEventListener("fullscreenchange", checkOrientation);
    return () => {
      window.removeEventListener("resize", checkOrientation);
      window.removeEventListener("orientationchange", checkOrientation);
      document.removeEventListener("fullscreenchange", checkOrientation);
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

  const toggleFullscreen = async () => {
    if (document.fullscreenElement) {
      await document.exitFullscreen().catch(() => {});
    } else {
      await requestLandscapeFullscreen();
    }
  };

  return (
    <div className="min-h-[100dvh] w-full flex flex-col items-center justify-center bg-gradient-to-b from-[#E8F7FF] via-[#FFFDF5] to-[#F2FBE8] p-0 sm:p-2 overflow-hidden">
      {/* 16:9 Responsive Stage Container (fits Mobile, Tablet & PC cleanly) */}
      <div className="relative w-full max-w-[1440px] h-[100dvh] sm:h-[min(calc(100dvh-1rem),calc(100vw*9/16))] sm:max-h-[810px] bg-white/50 sm:rounded-[2rem] sm:shadow-xl sm:border-2 sm:border-white/80 overflow-y-auto overflow-x-hidden flex flex-col">
        {children}

        {/* Floating Fullscreen Toggle (bottom-right) */}
        <button
          type="button"
          onClick={toggleFullscreen}
          aria-label={isFullscreen ? "Thoát toàn màn hình" : "Toàn màn hình"}
          title={isFullscreen ? "Thoát toàn màn hình" : "Toàn màn hình 16:9"}
          className="fixed bottom-3 right-3 z-40 p-2.5 rounded-2xl bg-white/90 hover:bg-white text-slate-600 shadow-md border-2 border-slate-200 cursor-pointer transition-transform active:scale-95"
        >
          {isFullscreen ? (
            <Minimize2 className="w-5 h-5" />
          ) : (
            <Maximize2 className="w-5 h-5" />
          )}
        </button>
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
