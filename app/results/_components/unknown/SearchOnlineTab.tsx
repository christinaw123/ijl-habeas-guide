"use client";

import type { ReactNode } from "react";
import { AlertCircle, CircleCheck, ExternalLink } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import TimingBadge from "./TimingBadge";
import FoundCallout from "./FoundCallout";

// "Search Online" tab: what you need, the ICE Detainee Locator, then other search
// tools (VINELink, EOIR ACIS), then the "Found the person?" box.

const VINE_STEPS = [1, 2, 3, 4, 5, 6] as const;

function NeedItem({ children, first = false }: { children: ReactNode; first?: boolean }) {
  return (
    <div className={`flex items-start gap-3 ${first ? "" : "pt-3"}`}>
      <CircleCheck className="mt-0.5 h-5 w-5 shrink-0 text-(--ijl-callout-text)" aria-hidden />
      <span className="font-proxima text-[16px] leading-6 text-(--ijl-callout-text)">{children}</span>
    </div>
  );
}

// The three search-tool cards (ICE, VINELink, EOIR) share one look.
const toolCard =
  "rounded-2xl border border-(--ijl-light-purple-200) bg-white p-6 shadow-sm";
const toolHeading = "font-proxima text-[20px] font-bold leading-6 text-(--ijl-title)";
const toolBody = "pt-4 font-proxima text-[16px] leading-6 text-foreground";
// Outlined pill that opens the tool's website in a new tab.
const toolCta =
  "inline-flex items-center justify-center gap-2.5 rounded-full border-2 border-(--ijl-purple) bg-white px-8 py-4 font-proxima text-[16px] font-bold leading-4 tracking-[1.3px] text-(--ijl-purple) transition-colors hover:bg-(--ijl-contact-bg)";

export default function SearchOnlineTab({ onANumberClick }: { onANumberClick: () => void }) {
  const { t } = useLanguage();
  return (
    <div>
      <h2 className="oswald pb-4 text-[24px] font-medium leading-[31px] ijl-title-color">
        {t("resultsUnknown.searchOnline.heading")}
      </h2>

      <div className="pb-4">
        <TimingBadge>{t("resultsUnknown.searchOnline.timingBadge")}</TimingBadge>
      </div>

      {/* What you need */}
      <div className="rounded-2xl bg-(--ijl-callout-bg) px-6 py-4">
        <h3 className="font-proxima text-[16px] font-bold leading-[22px] text-(--ijl-purple)">
          {t("resultsUnknown.searchOnline.need.heading")}
        </h3>
        <div className="pt-3">
          <NeedItem first>
            {t("resultsUnknown.searchOnline.need.anumber")}{" "}
            <button type="button" onClick={onANumberClick} className="text-[14px] leading-[21px] underline hover:no-underline">
              {t("resultsUnknown.searchOnline.need.anumberLink")}
            </button>
          </NeedItem>
          <p className="pt-3 font-proxima text-[14px] leading-[21px] text-(--ijl-swirl)">
            {t("resultsUnknown.searchOnline.need.or")}
          </p>
          <NeedItem>{t("resultsUnknown.searchOnline.need.name")}</NeedItem>
          <NeedItem>{t("resultsUnknown.searchOnline.need.dob")}</NeedItem>
          <NeedItem>{t("resultsUnknown.searchOnline.need.country")}</NeedItem>
        </div>
      </div>

      {/* ICE Detainee Locator */}
      <div className="pt-6">
        <div className={toolCard}>
          <h3 className={toolHeading}>
            {t("resultsUnknown.searchOnline.ice.heading")}
          </h3>
          <p className={toolBody}>
            {t("resultsUnknown.searchOnline.ice.intro")}{" "}
            <strong className="font-bold">{t("resultsUnknown.searchOnline.ice.introBold")}</strong>
          </p>
          <div className="pt-4 pb-4">
            <h4 className="flex items-center gap-2 font-proxima text-[16px] font-bold leading-[23px] text-(--ijl-title)">
              <AlertCircle className="h-4 w-4 shrink-0 text-(--ijl-tips-icon)" aria-hidden />
              {t("resultsUnknown.searchOnline.ice.tips.label")}
            </h4>
            <ul className="list-disc space-y-2 ps-5 pt-2 font-proxima text-[16px] leading-6 text-foreground">
              <li>{t("resultsUnknown.searchOnline.ice.tips.1")}</li>
              <li>{t("resultsUnknown.searchOnline.ice.tips.2")}</li>
              <li>{t("resultsUnknown.searchOnline.ice.tips.3")}</li>
              <li>{t("resultsUnknown.searchOnline.ice.tips.4")}</li>
            </ul>
          </div>
          <a
            href="https://locator.ice.gov/odls/"
            target="_blank"
            rel="noopener noreferrer"
            className={toolCta}
          >
            {t("resultsUnknown.searchOnline.ice.cta")}
            <ExternalLink className="h-5 w-5 shrink-0 rtl:-scale-x-100" aria-hidden />
          </a>
        </div>
      </div>

      {/* Other tools */}
      <h3 className="pt-6 font-proxima text-[20px] font-bold leading-7 text-(--ijl-title)">
        {t("resultsUnknown.searchOnline.other.heading")}
      </h3>

      <div className="pt-4">
        <div className={toolCard}>
          <h4 className={toolHeading}>{t("resultsUnknown.searchOnline.vine.heading")}</h4>
          <p className={toolBody}>{t("resultsUnknown.searchOnline.vine.intro")}</p>
          <div className="pt-4">
            <h5 className="font-proxima text-[16px] font-bold leading-[23px] text-(--ijl-title)">
              {t("resultsUnknown.searchOnline.vine.howTo")}
            </h5>
            <ol className="list-decimal space-y-2 ps-5 pt-2 pb-4 font-proxima text-[16px] leading-6 text-foreground">
              {VINE_STEPS.map((n) => (
                <li key={n}>{t(`resultsUnknown.searchOnline.vine.step${n}`)}</li>
              ))}
            </ol>
          </div>
          <a
            href="https://www.vinelink.com/"
            target="_blank"
            rel="noopener noreferrer"
            className={toolCta}
          >
            {t("resultsUnknown.searchOnline.vine.cta")}
            <ExternalLink className="h-5 w-5 shrink-0 rtl:-scale-x-100" aria-hidden />
          </a>
        </div>
      </div>

      <div className="pt-6">
        <div className={toolCard}>
          <h4 className={toolHeading}>{t("resultsUnknown.searchOnline.eoir.heading")}</h4>
          <p className={toolBody}>{t("resultsUnknown.searchOnline.eoir.intro")}</p>
          <div className="flex items-start gap-3 pt-4 pb-3">
            <CircleCheck className="mt-0.5 h-5 w-5 shrink-0 text-foreground" aria-hidden />
            <span className="font-proxima text-[16px] leading-6 text-foreground">
              {t("resultsUnknown.searchOnline.need.anumber")}{" "}
              <button
                type="button"
                onClick={onANumberClick}
                className="text-[14px] leading-[21px] text-(--ijl-callout-title) underline hover:no-underline"
              >
                {t("resultsUnknown.searchOnline.need.anumberLink")}
              </button>
            </span>
          </div>
          <a
            href="https://acis.eoir.justice.gov/en/"
            target="_blank"
            rel="noopener noreferrer"
            className={toolCta}
          >
            {t("resultsUnknown.searchOnline.eoir.cta")}
            <ExternalLink className="h-5 w-5 shrink-0 rtl:-scale-x-100" aria-hidden />
          </a>
        </div>
      </div>

      {/* Found the person? */}
      <div className="pt-6">
        <FoundCallout />
      </div>
    </div>
  );
}
