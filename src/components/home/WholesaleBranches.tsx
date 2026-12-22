"use client";

import Image from "next/image";
import type { Locale } from "@/types";
import type { Dictionary } from "@/i18n/getDictionary";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { cinematicBackgrounds } from "@/lib/assets";
import { useWhatsApp } from "@/components/providers/SiteSettingsProvider";

export function WholesaleBranches({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const whatsapp = useWhatsApp();
  return (
    <section id="branches" className="bg-surface py-section-lg">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-stretch gap-gutter-xl px-page-margin-mobile sm:px-page-margin-desktop lg:grid-cols-12">
        <Reveal className="lg:col-span-5">
          <div id="wholesale" className="flex h-full flex-col justify-between gap-gutter-lg rounded-md bg-midnight-navy p-gutter-xl text-on-dark-surface">
            <div className="flex flex-col gap-gutter-md">
              <span className="font-label text-label-md uppercase text-ice-blue">{dict.wholesale.badge}</span>
              <h2 className="font-headline text-headline-lg uppercase">{dict.wholesale.title}</h2>
              <p className="font-body text-body-md text-on-dark-surface-muted">{dict.wholesale.body}</p>
            </div>
            <div>
              <Button href={`/${locale}/catalog`} variant="accent" iconRight="ArrowRight" animateRight>
                {dict.wholesale.cta}
              </Button>
            </div>
          </div>
        </Reveal>

        <Reveal className="lg:col-span-7">
          <div className="grid h-full grid-cols-1 overflow-hidden rounded-md border border-outline-variant bg-surface-container sm:grid-cols-12">
            <div className="relative min-h-[200px] sm:col-span-5">
              <Image
                src={cinematicBackgrounds.branch}
                alt=""
                fill
                sizes="(max-width: 640px) 100vw, 40vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-midnight-navy/40 to-transparent" />
            </div>
            <div className="flex flex-col justify-between gap-gutter-md p-gutter-xl sm:col-span-7">
              <div className="flex flex-col gap-gutter-sm">
                <h2 className="font-headline text-headline-md uppercase text-on-surface">{dict.wholesale.branchesTitle}</h2>
                <p className="font-body text-body-sm text-on-surface-variant">{dict.wholesale.branchesBody}</p>
              </div>
              <div className="flex flex-wrap items-center gap-gutter-sm pt-2">
                <Button href={`/${locale}#branches`} variant="primary" size="sm">
                  {dict.wholesale.viewBranches}
                </Button>
                <Button href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer" variant="outline" size="sm">
                  <Icon name="MessageCircle" className="h-4 w-4 text-success" />
                  {dict.common.whatsapp}
                </Button>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
