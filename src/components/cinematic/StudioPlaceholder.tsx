import { cn } from "@/lib/cn";

/**
 * Branded studio placeholder — shown wherever authentic product photography is
 * not yet registered. It is clearly a placeholder (never a real/other bike's
 * photo), yet stays premium: illuminated navy platform, electric-blue radial glow,
 * aerodynamic motorcycle silhouette, floor reflection, and an optional tag.
 */
export function StudioPlaceholder({
  label,
  accent = "#009FE3",
  className,
  showTag = true,
  compact = false,
}: {
  label?: string;
  accent?: string;
  className?: string;
  showTag?: boolean;
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        "relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-b from-dark-surface-container to-midnight-navy",
        className,
      )}
    >
      <div className="absolute inset-0 blueprint-grid-dark opacity-50" />
      {/* radial platform illumination */}
      <div className="absolute left-1/2 bottom-[14%] h-[55%] w-[86%] -translate-x-1/2 rounded-[100%] platform-glow motion-safe:animate-platform" />
      {/* floor line */}
      <div className="absolute inset-x-[8%] bottom-[22%] h-px bg-gradient-to-r from-transparent via-ice-blue/40 to-transparent" />

      {/* Decorative silhouette: the placeholder's meaning is conveyed by the visible
          tag below and by the enclosing card/viewer's accessible name. */}
      <svg
        viewBox="0 0 440 240"
        className={cn("relative z-10 w-[78%]", compact ? "max-w-[220px]" : "max-w-[360px]")}
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <linearGradient id="bikeBody" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#65D5F5" stopOpacity="0.95" />
            <stop offset="0.5" stopColor={accent} stopOpacity="0.9" />
            <stop offset="1" stopColor="#155691" stopOpacity="0.95" />
          </linearGradient>
          <linearGradient id="bikeWheel" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#B4C5FB" stopOpacity="0.6" />
            <stop offset="1" stopColor="#0E295E" stopOpacity="0.9" />
          </linearGradient>
        </defs>

        <g>
          {/* wheels */}
          <circle cx="118" cy="168" r="44" fill="none" stroke="url(#bikeWheel)" strokeWidth="9" />
          <circle cx="118" cy="168" r="22" fill="none" stroke={accent} strokeWidth="3" opacity="0.7" />
          <circle cx="330" cy="168" r="44" fill="none" stroke="url(#bikeWheel)" strokeWidth="9" />
          <circle cx="330" cy="168" r="22" fill="none" stroke={accent} strokeWidth="3" opacity="0.7" />

          {/* body */}
          <path
            d="M150 150 C150 138 160 131 176 131 L210 130 C218 118 232 114 248 120 L272 130 C286 134 298 143 304 153 L312 153 C312 162 306 168 296 169 L188 170 C168 170 150 164 150 150 Z"
            fill="url(#bikeBody)"
          />
          {/* tank highlight */}
          <path d="M214 132 C224 123 238 121 250 126 L246 134 C236 130 224 131 216 137 Z" fill="#ffffff" opacity="0.35" />
          {/* seat/tail */}
          <path d="M150 150 C148 143 152 137 162 136 L188 135 L188 150 Z" fill="#0E295E" opacity="0.9" />
          {/* front cowl / headlight */}
          <path d="M300 140 C312 140 320 147 320 156 L306 158 C304 150 300 146 296 145 Z" fill="#65D5F5" opacity="0.85" />
          {/* fork */}
          <line x1="316" y1="150" x2="332" y2="172" stroke={accent} strokeWidth="5" strokeLinecap="round" />
          {/* handlebar stem + bar */}
          <line x1="312" y1="150" x2="322" y2="122" stroke="#B4C5FB" strokeWidth="5" strokeLinecap="round" />
          <line x1="316" y1="122" x2="338" y2="118" stroke="#B4C5FB" strokeWidth="5" strokeLinecap="round" />
          {/* swingarm + exhaust */}
          <line x1="188" y1="162" x2="292" y2="166" stroke="#0E295E" strokeWidth="4" opacity="0.8" />
          <path d="M150 160 L96 168 C88 169 86 176 94 178 L150 172 Z" fill="#B4C5FB" opacity="0.5" />
        </g>

        {/* reflection */}
        <g transform="translate(0,372) scale(1,-1)" opacity="0.18">
          <path
            d="M150 150 C150 138 160 131 176 131 L210 130 C218 118 232 114 248 120 L272 130 C286 134 298 143 304 153 L312 153 C312 162 306 168 296 169 L188 170 C168 170 150 164 150 150 Z"
            fill={accent}
          />
          <circle cx="118" cy="168" r="44" fill="none" stroke={accent} strokeWidth="9" />
          <circle cx="330" cy="168" r="44" fill="none" stroke={accent} strokeWidth="9" />
        </g>
      </svg>

      {showTag && label && (
        <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full border border-brand-blue bg-midnight-navy/80 px-3 py-1 font-label text-label-sm text-on-dark-surface-muted backdrop-blur-sm">
          {label}
        </span>
      )}
    </div>
  );
}
