"use client";

import React, { useEffect, useState } from "react";
import { Maximize2, Minimize2 } from "lucide-react";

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
      className="bvh-btn-surface d-flex align-items-center justify-content-center p-2"
      style={{ width: "40px", height: "40px" }}
    >
      {isFullscreen ? (
        <Minimize2 className="w-4 h-4" />
      ) : (
        <Maximize2 className="w-4 h-4" />
      )}
    </button>
  );
}

export function ViewportStage({ children }: ViewportStageProps) {
  return (
    <div className="ds-viewport-root">
      {/* Bootstrap + Figma Design System Stage Container */}
      <div className="ds-stage-shell">
        {children}
      </div>
    </div>
  );
}
