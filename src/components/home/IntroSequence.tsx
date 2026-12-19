"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import type { Locale } from "@/types";

/**
 * Cinematic motorcycle-video intro (home page, once per browser session).
 *
 * Plays the supplied clip (public/video/hero-intro.mp4) full-screen while the
 * site content is hidden. When the clip ends it freezes on its final frame (the
 * bike stays put — never resets), then the site content reveals with a staggered
 * slide-down/fade and this overlay crossfades away to the Hero, whose background
 * is the clip's final frame (hero-intro-poster.jpg) — so the motorcycle remains
 * in its final position as the Hero's main visual.
 *
 * The gate (`html.intro-active`) is set pre-paint by an inline script in
 * layout.tsx, so there is no flash of content. Reduced-motion and non-home loads
 * never play (content shows immediately). Autoplay rejection / load errors reveal
 * the content gracefully instead of trapping the user.
 */

const SESSION_KEY = "alekhlas_intro_v1";

export function IntroSequence({ locale }: { locale: Locale }) {
  const pathname = usePathname() || `/${locale}`;
  const rootRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const gated =
      typeof document !== "undefined" &&
      document.documentElement.classList.contains("intro-active");
    const isHome = pathname === `/${locale}` || pathname === "/";
    if (!gated || !isHome) {
      document.documentElement.classList.remove("intro-active");
      return;
    }
    setActive(true);
  }, [pathname, locale]);

  useEffect(() => {
    if (!active) return;
    const root = rootRef.current;
    const video = videoRef.current;
    if (!root || !video) return;

    let done = false;

    const reveal = () => {
      try {
        sessionStorage.setItem(SESSION_KEY, "1");
      } catch {
        /* storage blocked — intro simply replays next load */
      }
      document.documentElement.classList.remove("intro-active");
      const shell = document.getElementById("site-shell");
      if (shell) {
        gsap.set(shell, { opacity: 1 });
        const targets = [
          ...Array.from(document.querySelectorAll("header")),
          ...Array.from(document.querySelectorAll("#main > *")),
        ];
        gsap.fromTo(
          targets,
          { y: 32, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.7, stagger: 0.1, ease: "power2.out", clearProps: "transform,opacity" },
        );
      }
    };

    const finish = () => {
      if (done) return;
      done = true;
      try {
        video.pause(); // freeze on the final frame (never reset to frame 0)
      } catch {
        /* no-op */
      }
      reveal();
      // crossfade the overlay away to the Hero (whose bg is the same final frame)
      gsap.to(root, {
        opacity: 0,
        duration: 0.9,
        ease: "power2.inOut",
        delay: 0.35,
        onComplete: () => setActive(false),
      });
    };

    const onEnded = () => finish();
    const onError = () => finish();

    video.addEventListener("ended", onEnded);
    video.addEventListener("error", onError);

    // Attempt muted autoplay; if blocked, reveal immediately (fallback).
    video.muted = true;
    const p = video.play();
    if (p && typeof p.then === "function") {
      p.catch(() => finish());
    }

    // Safety net: never trap the user (clip is ~4s; reveal by then + buffer).
    const safety = window.setTimeout(finish, 9000);

    return () => {
      window.clearTimeout(safety);
      video.removeEventListener("ended", onEnded);
      video.removeEventListener("error", onError);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  // Rendered only while the intro actually plays, so the 2.6 MB clip is never
  // fetched on non-intro loads (the pre-hydration frame stays navy via the gate CSS).
  if (!active) return null;

  return (
    <div
      id="intro-overlay"
      ref={rootRef}
      aria-hidden="true"
      className="fixed inset-0 z-[120] flex items-center justify-center overflow-hidden bg-black"
    >
      {/* scale-[1.26] crops the clip's baked-in letterbox bars so it is full-bleed on every viewport */}
      <video
        ref={videoRef}
        className="h-full w-full scale-[1.26] object-cover"
        src="/video/hero-intro.mp4"
        muted
        playsInline
        preload="auto"
        autoPlay
        // no controls, no loop — plays once and holds the last frame
      />
    </div>
  );
}
