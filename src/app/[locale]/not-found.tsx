import Link from "next/link";

export default function LocaleNotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-gutter-md px-page-margin-mobile text-center">
      <p className="font-display text-display-lg text-primary">404</p>
      <p className="max-w-md font-body text-body-lg text-on-surface-variant">
        This page could not be found. / تعذّر العثور على هذه الصفحة.
      </p>
      <div className="flex gap-gutter-sm">
        <Link href="/en" className="rounded bg-primary px-5 py-2.5 font-label text-label-lg text-on-primary">English</Link>
        <Link href="/ar" className="rounded border border-outline-variant px-5 py-2.5 font-label text-label-lg text-on-surface">العربية</Link>
      </div>
    </div>
  );
}
