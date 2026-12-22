"use client";

import Link from "next/link";
import type { Locale, Motorcycle } from "@/types";
import type { Dictionary } from "@/i18n/getDictionary";
import { useBrandName } from "@/components/providers/BrandsProvider";
import { lt } from "@/lib/localize";
import { formatEGP, formatMonthly } from "@/lib/format";
import { interpolate } from "@/i18n/getDictionary";
import { ProductImage } from "./ProductImage";
import { ProductStageBackdrop } from "./ProductStageBackdrop";
import { FavoriteButton } from "./FavoriteButton";
import { CompareButton } from "./CompareButton";
import { StatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

export function MotorcycleCard({
  m,
  locale,
  dict,
  priority,
}: {
  m: Motorcycle;
  locale: Locale;
  dict: Dictionary;
  priority?: boolean;
}) {
  const brandName = useBrandName();
  const href = `/${locale}/motorcycles/${m.slug}`;
  const engine = m.engineCc ? `${brandName(m.brandId)} · ${m.engineCc}cc` : `${brandName(m.brandId)} · ${lt(m.engineLabel, locale)}`;

  return (
    <article className="bike-card group flex h-full flex-col justify-between overflow-hidden rounded-md border border-outline-variant bg-surface-container shadow-card-rest">
      <div>
        <div className="relative aspect-[4/3] overflow-hidden bg-surface-container-low">
          {/* Showroom hall behind the card image — the bike reads as standing in the showroom
              (shows through transparent cut-out uploads; full-frame photos cover it). */}
          <ProductStageBackdrop />
          <Link href={href} aria-label={m.name} className="relative block h-full w-full">
            <ProductImage
              brandId={m.brandId}
              modelSlug={m.slug}
              colorId={m.colors[0]?.id}
              angleId="front"
              alt={m.name}
              placeholderLabel={dict.details.photoPending}
              priority={priority}
            />
          </Link>
          <StatusBadge status={m.status} dict={dict} className="absolute top-3 ltr:left-3 rtl:right-3" />
          <div className="absolute top-3 ltr:right-3 rtl:left-3">
            <FavoriteButton slug={m.slug} name={m.name} dict={dict} />
          </div>
        </div>

        <div className="flex flex-col gap-gutter-sm p-gutter-lg">
          <span className="font-label text-label-sm uppercase text-primary">{engine}</span>
          <h3 className="font-title text-title-lg text-on-surface-container">
            <Link href={href} className="hover:text-primary transition-colors duration-state-change">
              {m.name}
            </Link>
          </h3>

          <div className="flex items-center gap-gutter-sm" role="group" aria-label={dict.common.availableColors}>
            {m.colors.map((c) => (
              <span
                key={c.id}
                title={lt(c.name, locale)}
                className="h-4 w-4 rounded-full border border-outline-variant"
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>

          <div className="flex items-baseline justify-between border-t border-outline-variant pt-3">
            <div>
              <p className="font-body text-body-sm text-on-surface-variant">{dict.common.cashIndicative}</p>
              <p className="font-title text-title-md tabular-nums text-on-surface-container">
                {formatEGP(m.cashPriceEGP, locale)}
              </p>
            </div>
            <div className="ltr:text-right rtl:text-left">
              <p className="font-body text-body-sm text-on-surface-variant">{dict.common.installment}</p>
              <p className="font-label text-label-md tabular-nums text-primary">
                {interpolate(dict.common.estPerMo, { v: formatEGP(m.monthlyEstimateEGP, locale) })}
              </p>
            </div>
          </div>
        </div>
      </div>

      <footer className="flex items-center gap-gutter-sm px-gutter-lg pb-gutter-lg">
        <Button href={href} variant="primary" className="flex-1">
          {dict.common.viewDetails}
        </Button>
        <CompareButton slug={m.slug} name={m.name} dict={dict} />
      </footer>
    </article>
  );
}
