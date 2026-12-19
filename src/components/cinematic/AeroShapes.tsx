import { cn } from "@/lib/cn";

/** Aerodynamic fairing-inspired curve used to anchor light sections. */
export function AeroCurve({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 800 200"
      fill="none"
      preserveAspectRatio="none"
      className={cn("pointer-events-none absolute text-primary-container", className)}
    >
      <path d="M0 160 C220 140 420 20 800 40 L800 0 L0 0 Z" fill="currentColor" />
    </svg>
  );
}

/** Soft wave motif echoing the brand emblem, used on navy surfaces/footer. */
export function BrandWave({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 1440 120"
      fill="none"
      preserveAspectRatio="none"
      className={cn("pointer-events-none absolute text-brand-blue", className)}
    >
      <path d="M0 40 C360 110 1080 -10 1440 60 L1440 0 L0 0 Z" fill="currentColor" />
      <path d="M0 70 C360 130 1080 20 1440 86 L1440 60 C1080 -10 360 110 0 40 Z" fill="#65D5F5" opacity="0.18" />
    </svg>
  );
}
