import { cn } from "@/lib/cn";

/**
 * Shared ALEKHLAS MOTORS hero motorcycle art.
 *
 * A brand-neutral, stylised sport-bike SILHOUETTE (never a real marque or a
 * specific product). Drawn once here and reused by both the looping hero stage
 * and the cinematic intro, so the animated "hero object" is identical everywhere.
 *
 * Intrinsic coordinate space: a 700×300 box. Wheel geometry is centred at its
 * own origin and placed with a translate, so GSAP can spin each wheel around its
 * true centre (default bbox-centre origin) even while the whole bike is moving.
 *
 * `id` namespaces the gradient/filter ids so multiple instances can coexist on
 * one page without colliding.
 */

function Wheel({ cx, spinClass }: { cx: number; spinClass: string }) {
  return (
    <g transform={`translate(${cx} 250)`}>
      <g className={spinClass}>
        <circle r="56" fill="#0a1733" />
        <circle r="44" fill="#0c1f40" stroke="#2a5c92" strokeWidth="3" />
        <g stroke="#1b4170" strokeWidth="10" strokeLinecap="round">
          <line x1="0" y1="0" x2="0" y2="-40" />
          <line x1="0" y1="0" x2="35" y2="20" />
          <line x1="0" y1="0" x2="-35" y2="20" />
        </g>
        <circle r="9" fill="#009fe3" />
      </g>
    </g>
  );
}

export function MotoDefs({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`${id}-body`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#1b3c66" />
        <stop offset="0.55" stopColor="#102a4f" />
        <stop offset="1" stopColor="#0a1c3d" />
      </linearGradient>
      <linearGradient id={`${id}-edge`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#65D5F5" stopOpacity="0" />
        <stop offset="0.5" stopColor="#65D5F5" stopOpacity="0.9" />
        <stop offset="1" stopColor="#009fe3" stopOpacity="0" />
      </linearGradient>
      <radialGradient id={`${id}-dust`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#dbe7ff" stopOpacity="0.85" />
        <stop offset="0.6" stopColor="#8fb3e6" stopOpacity="0.5" />
        <stop offset="1" stopColor="#8fb3e6" stopOpacity="0" />
      </radialGradient>
      <filter id={`${id}-soft`} x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="3.2" />
      </filter>
    </defs>
  );
}

/** The bike itself (wheels + body), as a <g>. Place inside an <svg> with MotoDefs. */
export function MotoBike({ id, className }: { id: string; className?: string }) {
  return (
    <g className={cn("moto-bike", className)} style={{ willChange: "transform" }}>
      {/* wheels (behind body) */}
      <Wheel cx={150} spinClass="moto-wheel-spin moto-wheel-rear" />
      <Wheel cx={470} spinClass="moto-wheel-spin moto-wheel-front" />

      {/* swingarm + raked front forks */}
      <path d="M150 250 L300 250" stroke="#16325a" strokeWidth="11" strokeLinecap="round" />
      <path d="M452 206 L470 250" stroke="#14315a" strokeWidth="13" strokeLinecap="round" />
      <path d="M466 200 L478 248" stroke="#20476f" strokeWidth="6" strokeLinecap="round" />

      {/* engine / belly block */}
      <path
        d="M212 228 L360 228 C380 228 388 250 379 268 L360 288 L238 288 C214 288 200 262 206 244 Z"
        fill="#0c2146"
        stroke="#1b3d68"
        strokeWidth="2"
      />
      {/* exhaust + muffler */}
      <path d="M300 258 C360 262 300 282 176 276" stroke="#20365a" strokeWidth="8" strokeLinecap="round" fill="none" />
      <ellipse cx="172" cy="276" rx="18" ry="10" fill="#26476d" />

      {/* tail + seat */}
      <path
        d="M112 208 C110 196 120 190 134 190 L212 196 L248 214 L248 228 L150 230 C126 230 112 222 112 208 Z"
        fill={`url(#${id}-body)`}
        stroke="#2a5c92"
        strokeWidth="2"
      />
      {/* fuel tank */}
      <path
        d="M250 214 C268 198 318 194 356 208 C374 214 368 232 348 234 L272 234 C258 234 248 226 250 214 Z"
        fill={`url(#${id}-body)`}
        stroke="#2a5c92"
        strokeWidth="2"
      />
      {/* front fairing + windscreen */}
      <path
        d="M352 212 C398 202 428 190 452 172 C466 162 486 168 484 184 L476 214 C472 226 456 228 446 222 L372 224 C358 222 350 218 352 212 Z"
        fill={`url(#${id}-body)`}
        stroke="#2a5c92"
        strokeWidth="2"
      />
      {/* windscreen glass accent */}
      <path d="M452 176 C464 168 480 172 478 185 L462 190 C456 184 452 180 452 176 Z" fill="#17365f" />
      <path d="M456 180 L474 184" stroke="#65D5F5" strokeWidth="2.5" strokeOpacity="0.7" />

      {/* electric rim-light along the top edge */}
      <path
        d="M114 202 C112 192 122 188 134 188 L212 194 C236 196 250 210 250 212 C268 198 318 194 356 208 C398 200 428 188 452 172"
        stroke={`url(#${id}-edge)`}
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />

      {/* clip-on handlebar, head/tail lights */}
      <path d="M408 214 L440 206" stroke="#0e2748" strokeWidth="7" strokeLinecap="round" />
      <circle cx="484" cy="196" r="6" fill="#bfe9ff" opacity="0.9" />
      <circle cx="118" cy="198" r="3.5" fill="#ff5a5a" opacity="0.85" />
    </g>
  );
}
