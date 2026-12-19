import type { Locale } from "@/types";
import type { Dictionary } from "@/i18n/getDictionary";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/Button";

export function InstallmentBanner({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  return (
    <section
      id="installments"
      className="relative overflow-hidden bg-gradient-to-r from-midnight-navy via-brand-blue/90 to-midnight-navy py-section-lg text-on-dark-surface"
    >
      <div className="light-beam motion-safe:animate-beam absolute inset-y-0 left-1/3 w-1/3" aria-hidden />
      <div className="absolute inset-0 blueprint-grid-dark opacity-40" aria-hidden />
      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-gutter-xl px-page-margin-mobile sm:px-page-margin-desktop lg:grid-cols-12">
        <Reveal className="flex flex-col gap-gutter-md lg:col-span-7">
          <h2 className="text-balance font-display text-display-md-mobile uppercase text-on-dark-surface sm:text-display-md">
            {dict.installmentBanner.title}
          </h2>
          <p className="max-w-xl text-pretty font-body text-body-lg text-on-dark-surface">
            {dict.installmentBanner.subtitle}
          </p>
        </Reveal>
        <div className="flex items-center lg:col-span-5 lg:justify-end">
          <Button href={`/${locale}/installments`} variant="accent" size="lg" iconLeft="Calculator">
            {dict.installmentBanner.cta}
          </Button>
        </div>
      </div>
    </section>
  );
}
