import Link from "next/link";

export default function RootNotFound() {
  return (
    <html lang="en" dir="ltr">
      <body className="flex min-h-screen flex-col items-center justify-center gap-6 bg-midnight-navy px-6 text-center text-white">
        <p className="text-6xl font-bold tracking-tight">404</p>
        <p className="max-w-md text-white/70">This page could not be found.</p>
        <Link href="/en" className="rounded bg-[#009FE3] px-6 py-3 font-semibold text-[#021945]">
          Go to ALEKHLAS MOTORS
        </Link>
      </body>
    </html>
  );
}
