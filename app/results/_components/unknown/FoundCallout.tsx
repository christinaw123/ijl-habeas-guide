"use client";

import Link from "next/link";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { ROUTES } from "@/lib/routes";

// "Found the person? Select the facility name…" box, at the end of every unknown-view tab.
export default function FoundCallout() {
  const { t } = useLanguage();
  return (
    <div className="rounded-2xl bg-(--ijl-callout-bg) px-4 py-3 font-proxima text-[16px] leading-[23px]">
      <p className="pb-1 font-bold leading-[22px] text-(--ijl-callout-title)">
        {t("resultsUnknown.callFacilities.found.title")}
      </p>
      <p className="text-(--ijl-purple)">
        <Link href={ROUTES.facility} className="font-medium underline hover:no-underline">
          {t("resultsUnknown.callFacilities.found.link")}
        </Link>{" "}
        {t("resultsUnknown.callFacilities.found.suffix")}
      </p>
    </div>
  );
}
