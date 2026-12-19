"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

/** Route-segment error boundary (bilingual, on-brand). */
export default function LocaleError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Surface for diagnostics; a real deployment would forward this to logging.
    console.error(error);
  }, [error]);

  const pathname = usePathname() || "/en";
  const locale = pathname.startsWith("/ar") ? "ar" : "en";
  const t =
    locale === "ar"
      ? { title: "حدث خطأ ما", body: "تعذّر تحميل هذا القسم. حاول مرة أخرى.", retry: "إعادة المحاولة", home: "الرئيسية" }
      : { title: "Something went wrong", body: "This section failed to load. Please try again.", retry: "Try again", home: "Home" };

  return (
    <div
      dir={locale === "ar" ? "rtl" : "ltr"}
      className="flex min-h-[70vh] flex-col items-center justify-center gap-gutter-lg bg-midnight-navy px-page-margin-mobile text-center text-on-dark-surface"
    >
      <span className="inline-flex h-16 w-16 items-center justify-center rounded-full border border-brand-blue bg-dark-surface-container text-accent">
        <Icon name="TriangleAlert" className="h-8 w-8" />
      </span>
      <h1 className="font-headline text-headline-lg uppercase">{t.title}</h1>
      <p className="max-w-md font-body text-body-lg text-on-dark-surface-muted">{t.body}</p>
      <div className="flex flex-col gap-gutter-md sm:flex-row">
        <Button variant="accent" size="lg" onClick={() => reset()}>
          {t.retry}
        </Button>
        <Button href={`/${locale}`} variant="secondary" size="lg">
          {t.home}
        </Button>
      </div>
    </div>
  );
}
