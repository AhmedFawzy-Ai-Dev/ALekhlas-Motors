/**
 * Showroom backdrop shown behind every product — its 2D photo and its interactive 3D model —
 * so the motorcycle reads as if it is standing inside the ALEKHLAS MOTORS showroom hall.
 *
 * Purely decorative (aria-hidden, pointer-events-none). Drop it as the FIRST child of a
 * `relative overflow-hidden` stage container; the real content (photo / transparent WebGL
 * canvas) renders on top, and shows this through wherever it is transparent.
 *
 * The soft top-and-bottom gradient grounds the product and lifts contrast so a dark bike
 * never gets lost against the bright marble floor.
 */
export function ProductStageBackdrop({ src = "/showroom/stage.webp" }: { src?: string }) {
  return (
    <>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url('${src}')` }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/30"
      />
    </>
  );
}
