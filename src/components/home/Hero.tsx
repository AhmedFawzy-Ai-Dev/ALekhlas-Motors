import Image from "next/image";
import type { Locale } from "@/types";
import type { Dictionary } from "@/i18n/getDictionary";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

export function Hero({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  return (
    <section className="relative flex min-h-[82vh] items-center overflow-hidden bg-midnight-navy text-on-dark-surface">
      {/* Hero main visual: the final frame of the cinematic intro clip. The intro
          overlay crossfades to this exact frame, so the motorcycle stays put. */}
      <div className="pointer-events-none absolute inset-0">
        <Image
          src="/video/hero-intro-poster.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-center brightness-110 contrast-[1.03] saturate-[1.08]"
        />
        {/* legibility scrims — lighter so the motorcycle reads as the main visual,
            with just enough darkening on the reading-start side for the copy */}
        <div className="absolute inset-0 tunnel-scrim opacity-60" />
        <div className="absolute inset-0 bg-gradient-to-t from-midnight-navy/75 via-midnight-navy/5 to-midnight-navy/30" />
        <div className="metallic-hairline absolute inset-x-0 top-0" />
      </div>

      <div className="relative mx-auto w-full max-w-7xl px-page-margin-mobile py-16 sm:px-page-margin-desktop lg:py-20">
        <div className="grid grid-cols-1 items-center gap-gutter-xl lg:grid-cols-12">
          <div className="flex flex-col gap-gutter-lg lg:col-span-7">
            <div className="animate-hero-1 inline-flex items-center gap-gutter-sm self-start rounded border border-brand-blue bg-dark-surface-container/80 px-3 py-1.5 backdrop-blur-sm">
              <Icon name="BadgeCheck" className="h-[1.1rem] w-[1.1rem] text-accent" />
              <span className="font-label text-label-md text-ice-blue">{dict.hero.badge}</span>
            </div>

            <h1 className="animate-hero-2 text-balance font-display text-display-lg-mobile uppercase tracking-tight text-on-dark-surface [text-shadow:0_2px_24px_rgba(7,29,73,0.55)] sm:text-display-lg">
              {dict.hero.title}
            </h1>

            <p className="animate-hero-2 max-w-xl text-pretty font-body text-body-lg text-on-dark-surface-muted [text-shadow:0_1px_16px_rgba(7,29,73,0.5)]">
              {dict.hero.subtitle}
            </p>

            <div className="animate-hero-3 flex flex-col gap-gutter-md pt-2 sm:flex-row sm:items-center">
              <Button href={`/${locale}/catalog`} variant="accent" size="lg" iconRight="ArrowRight" animateRight className="rtl:[&_svg]:scale-x-[-1]">
                {dict.hero.ctaExplore}
              </Button>
              <Button href={`/${locale}/installments`} variant="secondary" size="lg">
                {dict.hero.ctaInstallments}
              </Button>
            </div>
          </div>

          <div className="w-full max-w-sm justify-self-start lg:col-span-5 lg:justify-self-end">
            <div className="animate-hero-3 flex flex-col gap-gutter-md rounded-md border border-brand-blue bg-dark-surface-container/90 p-gutter-lg backdrop-blur-md">
              <div className="flex items-center justify-between border-b border-brand-blue pb-3">
                <span className="font-label text-label-md text-ice-blue">{dict.hero.highlightsTitle}</span>
                <Icon name="Gauge" className="h-5 w-5 text-accent" />
              </div>
              <div className="grid grid-cols-2 gap-gutter-md">
                <div>
                  <p className="font-display text-headline-lg tabular-nums text-on-dark-surface">{dict.hero.stat1Value}</p>
                  <p className="font-body text-body-sm text-on-dark-surface-muted">{dict.hero.stat1Label}</p>
                </div>
                <div>
                  <p className="font-display text-headline-lg tabular-nums text-on-dark-surface">{dict.hero.stat2Value}</p>
                  <p className="font-body text-body-sm text-on-dark-surface-muted">{dict.hero.stat2Label}</p>
                </div>
              </div>
              <p className="border-t border-brand-blue pt-3 font-body text-body-sm text-on-dark-surface-muted">
                {dict.hero.disclaimer}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
