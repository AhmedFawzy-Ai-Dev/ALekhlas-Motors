"use client";

import { useState } from "react";
import type { Branch, Locale, Motorcycle } from "@/types";
import type { Dictionary } from "@/i18n/getDictionary";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { useWhatsApp } from "@/components/providers/SiteSettingsProvider";
import { InquiryModal } from "./InquiryModal";

export function DetailActions({
  locale,
  dict,
  slug,
  modelName,
  motorcycles,
  branches,
}: {
  locale: Locale;
  dict: Dictionary;
  slug: string;
  modelName: string;
  motorcycles?: Motorcycle[];
  branches?: Branch[];
}) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"cash" | "installment">("installment");
  const whatsapp = useWhatsApp();

  return (
    <div className="flex flex-col gap-gutter-sm pt-2">
      <Button
        variant="primary"
        size="lg"
        className="w-full"
        iconLeft="CalendarDays"
        onClick={() => {
          setTab("installment");
          setOpen(true);
        }}
      >
        {dict.details.bookVisit}
      </Button>
      <div className="grid grid-cols-2 gap-gutter-sm">
        <Button
          variant="outline"
          onClick={() => {
            setTab("cash");
            setOpen(true);
          }}
        >
          <Icon name="Calculator" className="h-[1.05rem] w-[1.05rem] text-primary" />
          {dict.details.requestQuote}
        </Button>
        <Button
          href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(modelName)}`}
          target="_blank"
          rel="noopener noreferrer"
          variant="success"
        >
          <Icon name="MessageCircle" className="h-[1.05rem] w-[1.05rem]" />
          {dict.common.whatsapp}
        </Button>
      </div>

      <InquiryModal open={open} onClose={() => setOpen(false)} locale={locale} dict={dict} defaultTab={tab} defaultModel={slug} motorcycles={motorcycles} branches={branches} />
    </div>
  );
}
