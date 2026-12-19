import Image from "next/image";
import { cn } from "@/lib/cn";

/**
 * Layered cinematic showroom backdrop.
 * Photography (licensed stock) is strictly atmospheric and always sits behind a
 * navy tunnel scrim + radial electric-blue platform glow — never used to depict a
 * specific product. Pure CSS/SVG layers keep it premium even with no photo.
 */
export function ShowroomBackdrop({
  image,
  priority,
  withBeam = true,
  withGrid = true,
  withPlatform = true,
  scrim = true,
  className,
  imageAlt = "",
}: {
  image?: string;
  priority?: boolean;
  withBeam?: boolean;
  withGrid?: boolean;
  withPlatform?: boolean;
  scrim?: boolean;
  className?: string;
  imageAlt?: string;
}) {
  return (
    <div className={cn("pointer-events-none absolute inset-0 overflow-hidden bg-midnight-navy", className)} aria-hidden={imageAlt === ""}>
      {image && (
        <Image
          src={image}
          alt={imageAlt}
          fill
          priority={priority}
          sizes="100vw"
          className="object-cover object-center opacity-55"
        />
      )}
      {withGrid && <div className="absolute inset-0 blueprint-grid-dark opacity-60" />}
      {scrim && <div className="absolute inset-0 tunnel-scrim" />}
      {withPlatform && (
        <div className="absolute left-1/2 top-[62%] h-[60%] w-[120%] -translate-x-1/2 platform-glow motion-safe:animate-platform" />
      )}
      {withBeam && (
        <div className="light-beam motion-safe:animate-beam absolute inset-y-0 left-1/4 w-1/2" />
      )}
      {/* metallic top hairline */}
      <div className="metallic-hairline absolute inset-x-0 top-0" />
    </div>
  );
}

/** Compact radial platform glow for placing beneath product imagery. */
export function RadialPlatform({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute left-1/2 bottom-[8%] h-28 w-[78%] -translate-x-1/2 rounded-[100%] platform-glow motion-safe:animate-platform",
        className,
      )}
    />
  );
}

/** Technical blueprint dot-grid panel. */
export function BlueprintPanel({ dark, className }: { dark?: boolean; className?: string }) {
  return (
    <div
      aria-hidden
      className={cn("pointer-events-none absolute inset-0", dark ? "blueprint-grid-dark" : "blueprint-grid", className)}
    />
  );
}
