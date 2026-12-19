"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import type { Locale } from "@/types";
import { MotoBike, MotoDefs } from "./moto/MotoArt";

/**
 * Looping cinematic hero motorcycle stage.
 *
 * The brand-neutral sport-bike silhouette (see MotoArt) revs, launches forward
 * with a dust/burnout burst and speed-lines, then eases back and idles.
 *
 * - Pure SVG + transforms → sharp on any screen, no image/model download, LCP-safe.
 * - GSAP timeline scoped + reverted on unmount; wheels spin around their centres.
 * - Mirrored for RTL. Paused offscreen. Fully static under prefers-reduced-motion.
 */

const DUST = Array.from({ length: 14 });

export function HeroMotoStage({ locale }: { locale: Locale }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;

    const ctx = gsap.context(() => {
      const dust = gsap.utils.toArray<SVGElement>(".dust-p");
      const streaks = gsap.utils.toArray<SVGElement>(".streak");

      const spin = gsap.to(".moto-wheel-spin", {
        rotation: 360,
        duration: 1.1,
        ease: "none",
        repeat: -1,
      });
      spin.timeScale(0.35);

      gsap.set(dust, { opacity: 0, scale: 0, transformOrigin: "50% 50%" });
      gsap.set(streaks, { opacity: 0, scaleX: 0, transformOrigin: "100% 50%" });

      const burstDust = () => {
        dust.forEach((p) => {
          const rise = gsap.utils.random(-70, -14);
          const back = gsap.utils.random(20, 150);
          const s = gsap.utils.random(0.7, 2.1);
          gsap
            .timeline()
            .set(p, { x: 0, y: 0, scale: 0, opacity: 0 })
            .to(p, { x: -back, y: rise, scale: s, opacity: gsap.utils.random(0.28, 0.6), duration: 0.22, ease: "power2.out" })
            .to(p, { x: -back - gsap.utils.random(30, 90), y: rise - gsap.utils.random(10, 40), scale: s + 0.8, opacity: 0, duration: gsap.utils.random(0.7, 1.2), ease: "power1.out" }, ">-0.02");
        });
      };

      const streakFlash = () => {
        gsap.fromTo(
          streaks,
          { opacity: 0, scaleX: 0 },
          {
            opacity: 0.8,
            scaleX: 1,
            duration: 0.16,
            stagger: 0.03,
            ease: "power2.out",
            onComplete: () => {
              gsap.to(streaks, { opacity: 0, scaleX: 0, duration: 0.5, stagger: 0.02, ease: "power1.in" });
            },
          },
        );
      };

      const tl = gsap.timeline({ repeat: -1, repeatDelay: 1.3, delay: 0.4 });
      tl
        .from(".moto-bike", { yPercent: 8, opacity: 0, duration: 0.7, ease: "power2.out" })
        .to(".moto-bike", { x: -14, rotation: 1.6, duration: 0.42, ease: "power2.in" }, "+=0.5")
        .add("launch")
        .to(".moto-bike", { rotation: -4.5, duration: 0.14, ease: "power4.out" }, "launch")
        .to(".moto-bike", { x: 150, duration: 0.8, ease: "power3.out" }, "launch")
        .to(".moto-bike", { rotation: -1.5, duration: 0.7, ease: "power2.out" }, "launch+=0.14")
        .to(".moto-shadow", { scaleX: 1.25, opacity: 0.35, duration: 0.8, ease: "power2.out" }, "launch")
        .add(() => {
          spin.timeScale(6);
          burstDust();
          streakFlash();
        }, "launch")
        .to(".moto-bike", { x: 176, duration: 0.5, ease: "sine.inOut" })
        .add(() => {
          gsap.to(spin, { timeScale: 0.35, duration: 1.1 });
        })
        .to(".moto-bike", { x: 0, rotation: 0, duration: 1.1, ease: "power2.inOut" }, "+=0.15")
        .to(".moto-shadow", { scaleX: 1, opacity: 0.5, duration: 1.0, ease: "power2.inOut" }, "<")
        .to(".moto-bike", { y: -3, duration: 0.9, ease: "sine.inOut", yoyo: true, repeat: 1 });

      const io = new IntersectionObserver(
        (entries) => {
          const e = entries[0];
          if (!e) return;
          if (e.isIntersecting) {
            tl.play();
            spin.play();
          } else {
            tl.pause();
            spin.pause();
          }
        },
        { threshold: 0.12 },
      );
      io.observe(root);
      return () => io.disconnect();
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const mirror = locale === "ar";

  return (
    <div ref={rootRef} className="pointer-events-none relative w-full select-none" aria-hidden="true">
      <svg viewBox="0 0 700 300" className="h-auto w-full" style={mirror ? { transform: "scaleX(-1)" } : undefined} fill="none">
        <MotoDefs id="hm" />

        <ellipse className="moto-shadow" cx="300" cy="266" rx="210" ry="12" fill="#000" opacity="0.5" style={{ filter: "blur(6px)" }} />

        <g className="streaks" stroke="#9fd8f5" strokeLinecap="round">
          <line className="streak" x1="20" y1="120" x2="150" y2="120" strokeWidth="3" />
          <line className="streak" x1="10" y1="150" x2="170" y2="150" strokeWidth="4" />
          <line className="streak" x1="0" y1="182" x2="140" y2="182" strokeWidth="3" />
          <line className="streak" x1="30" y1="212" x2="160" y2="212" strokeWidth="4" />
          <line className="streak" x1="14" y1="240" x2="150" y2="240" strokeWidth="3" />
        </g>

        <g filter="url(#hm-soft)">
          {DUST.map((_, i) => (
            <circle key={i} className="dust-p" cx={120} cy={248} r={14} fill="url(#hm-dust)" />
          ))}
        </g>

        <MotoBike id="hm" />
      </svg>
    </div>
  );
}
