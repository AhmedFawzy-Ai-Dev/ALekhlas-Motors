import type { Locale, SpecGroup } from "@/types";
import type { Dictionary } from "@/i18n/getDictionary";
import { lt } from "@/lib/localize";
import { Reveal } from "@/components/motion/Reveal";
import { StaggerGroup, StaggerItem } from "@/components/motion/Stagger";
import { Icon, type IconName } from "@/components/ui/Icon";

export function SpecTable({
  groups,
  locale,
  dict,
}: {
  groups: SpecGroup[];
  locale: Locale;
  dict: Dictionary;
}) {
  return (
    <section className="border-y border-outline-variant bg-surface-container py-section-sm">
      <div className="mx-auto flex max-w-7xl flex-col gap-gutter-lg px-page-margin-mobile sm:px-page-margin-desktop">
        <Reveal className="flex flex-col gap-gutter-xs sm:flex-row sm:items-baseline sm:justify-between">
          <h2 className="font-headline text-headline-lg-mobile uppercase text-on-surface sm:text-headline-lg">
            {dict.details.specsTitle}
          </h2>
          <span className="font-body text-body-sm text-on-surface-variant">{dict.details.specsNote}</span>
        </Reveal>

        <StaggerGroup className="grid grid-cols-1 gap-gutter-lg md:grid-cols-3">
          {groups.map((g) => (
            <StaggerItem key={g.title.en} as="div" className="h-full">
              <div className="flex h-full flex-col gap-gutter-sm rounded-md border border-outline-variant bg-surface p-gutter-lg">
                <h3 className="flex items-center gap-gutter-sm font-title text-title-md text-primary">
                  <Icon name={g.icon as IconName} className="h-[1.1rem] w-[1.1rem]" />
                  {lt(g.title, locale)}
                </h3>
                <dl>
                  {g.items.map((item, i) => (
                    <div
                      key={item.label.en}
                      className={`flex justify-between py-1.5 font-body text-body-sm ${i < g.items.length - 1 ? "border-b border-outline-variant" : ""}`}
                    >
                      <dt className="text-on-surface-variant">{lt(item.label, locale)}</dt>
                      <dd className={`font-semibold text-on-surface ${item.numeric ? "tabular-nums" : ""}`}>
                        {lt(item.value, locale)}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </div>
    </section>
  );
}
