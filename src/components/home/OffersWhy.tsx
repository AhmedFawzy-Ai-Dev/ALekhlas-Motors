import type { Locale } from "@/types";
import type { Dictionary } from "@/i18n/getDictionary";
import { Reveal } from "@/components/motion/Reveal";
import { StaggerGroup, StaggerItem } from "@/components/motion/Stagger";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Icon, type IconName } from "@/components/ui/Icon";

export function OffersWhy({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  return (
    <section id="offers" className="border-b border-outline-variant bg-surface-container py-section-lg">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-gutter-xl px-page-margin-mobile sm:px-page-margin-desktop lg:grid-cols-12">
        <Reveal className="flex flex-col gap-gutter-md rounded-md border border-outline-variant bg-surface p-gutter-xl lg:col-span-5">
          <Badge className="self-start">{dict.offers.badge}</Badge>
          <h2 className="font-headline text-headline-lg-mobile uppercase text-on-surface sm:text-headline-lg">
            {dict.offers.title}
          </h2>
          <p className="font-body text-body-md text-on-surface-variant">{dict.offers.body}</p>
          <div className="pt-2">
            <Button href={`/${locale}/catalog`} variant="primary" iconRight="ArrowRight" animateRight>
              {dict.offers.cta}
            </Button>
          </div>
        </Reveal>

        <div className="flex flex-col gap-gutter-lg lg:col-span-7">
          <Reveal>
            <h2 className="font-headline text-headline-lg-mobile uppercase text-on-surface sm:text-headline-lg">
              {dict.offers.whyTitle}
            </h2>
          </Reveal>
          <StaggerGroup className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
            {dict.offers.why.map((item) => (
              <StaggerItem key={item.title} as="div">
                <div className="flex h-full items-start gap-gutter-md rounded border border-outline-variant bg-surface p-gutter-md">
                  <span className="shrink-0 text-primary">
                    <Icon name={item.icon as IconName} className="h-6 w-6" />
                  </span>
                  <div>
                    <h3 className="font-title text-title-md text-on-surface">{item.title}</h3>
                    <p className="font-body text-body-sm text-on-surface-variant">{item.body}</p>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </div>
    </section>
  );
}
