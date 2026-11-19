"use client";

import Link from "next/link";
import { Phone, ExternalLink, MapPin, ChevronDown } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { sanitizeUrl } from "@/lib/utils";
import { ROUTES } from "@/lib/routes";
import type { Tab, Facility } from "@/app/results/_lib/types";

export default function CallFacilitiesTab({
  facilities,
  accordionOpen,
  onToggleAccordion,
  onNavigate,
}: {
  facilities: Facility[] | null;
  accordionOpen: boolean;
  onToggleAccordion: () => void;
  onNavigate: (tab: Tab) => void;
}) {
  const { t } = useLanguage();
  return (
    <div>
      <h2 className="oswald pb-4 text-[24px] font-medium leading-[31px] ijl-title-color">
        {t("resultsUnknown.callFacilities.heading")}
      </h2>
      <p className="pb-3 font-proxima text-[16px] leading-[23px] text-foreground">
        {t("resultsUnknown.callFacilities.intro")}
      </p>

      {/* Accordion: How to call */}
      <div className="mt-6 mb-3 overflow-hidden rounded-2xl bg-(--ijl-callout-bg)">
        <button
          onClick={onToggleAccordion}
          className="flex w-full items-start justify-between gap-4 px-6 py-4 text-start font-proxima text-[16px] font-bold leading-[23px] text-(--ijl-callout-title)"
          aria-expanded={accordionOpen}
        >
          {t("resultsUnknown.callFacilities.accordion.title")}
          <ChevronDown
            className={`mt-0.5 h-4 w-4 shrink-0 text-foreground transition-transform ${
              accordionOpen ? "rotate-180" : ""
            }`}
            aria-hidden
          />
        </button>
        {accordionOpen && (
          <div className="px-6 pb-6 space-y-4">
            <p className="font-proxima text-base text-foreground">
              {t("resultsUnknown.callFacilities.accordion.intro")}
            </p>
            <div className="space-y-2">
              <h4 className="font-proxima font-bold text-base text-foreground">
                {t("resultsUnknown.callFacilities.accordion.whatToSay")}
              </h4>
              <div className="bg-white rounded-lg p-4">
                <p className="font-proxima text-base text-foreground italic">
                  {t("resultsUnknown.callFacilities.accordion.script")}
                </p>
              </div>
            </div>
            <div className="space-y-2">
              <h4 className="font-proxima font-bold text-base text-foreground">
                {t("resultsUnknown.callFacilities.accordion.tips.label")}
              </h4>
              <ul className="list-disc ps-5 space-y-2 font-proxima text-base text-foreground">
                <li>{t("resultsUnknown.callFacilities.accordion.tips.1")}</li>
                <li>{t("resultsUnknown.callFacilities.accordion.tips.2")}</li>
                <li>{t("resultsUnknown.callFacilities.accordion.tips.3")}</li>
                <li>{t("resultsUnknown.callFacilities.accordion.tips.4")}</li>
              </ul>
            </div>
            <div className="bg-white rounded-lg p-4 space-y-2">
              <h4 className="font-proxima font-bold text-base text-foreground">
                {t("resultsUnknown.callFacilities.accordion.rights.title")}
              </h4>
              <ul className="list-disc ps-5 space-y-2 font-proxima text-base text-foreground">
                <li>{t("resultsUnknown.callFacilities.accordion.rights.1")}</li>
                <li>{t("resultsUnknown.callFacilities.accordion.rights.2")}</li>
              </ul>
            </div>
          </div>
        )}
      </div>

      {/* Facility cards */}
      {facilities === null ? (
        <Spinner className="py-8" />
      ) : facilities.length === 0 ? (
        <p className="pt-6 font-proxima text-base text-(--ijl-muted)">
          {t("resultsUnknown.callFacilities.noResults")}
        </p>
      ) : (
        // Server order: distance from the arrest city (alphabetical without a city).
        <div className="space-y-4 pt-6">
          {facilities.map((f) => (
            <FacilityCard key={f.id} facility={f} />
          ))}
        </div>
      )}

      {/* Next steps */}
      <div className="grid gap-3 pt-6 sm:grid-cols-2">
        <div className="rounded-2xl bg-(--ijl-callout-bg) px-4 py-3 font-proxima text-[16px] leading-[23px]">
          <p className="pb-1 font-bold leading-[22px] text-(--ijl-callout-title)">
            {t("resultsUnknown.callFacilities.notFound.title")}
          </p>
          <p className="text-(--ijl-purple)">
            <button
              type="button"
              onClick={() => onNavigate("search-online")}
              className="underline hover:no-underline"
            >
              {t("resultsUnknown.callFacilities.notFound.link")}
            </button>{" "}
            {t("resultsUnknown.callFacilities.notFound.suffix")}
          </p>
        </div>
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
      </div>
    </div>
  );
}

function FacilityCard({ facility }: { facility: Facility }) {
  return (
    <div className="rounded-[10px] bg-(--ijl-card-gray) p-6">
      <h3 className="font-proxima text-[18px] font-bold leading-[25px] text-foreground">
        {facility.name}
      </h3>
      <div className="pt-3 font-proxima text-[16px] leading-[23px]">
        <div className="flex items-start gap-2">
          <MapPin className="mt-1 h-4 w-4 shrink-0 text-(--ijl-text-secondary)" aria-hidden />
          <div className="text-(--ijl-text-secondary)">
            {facility.address.map((line) => (
              <div key={line}><bdi dir="ltr">{line}</bdi></div>
            ))}
          </div>
        </div>
        {facility.phone && (
          <div className="flex items-center gap-2 pt-2">
            <Phone className="h-4 w-4 shrink-0 text-(--ijl-text-secondary)" aria-hidden />
            <a
              href={`tel:${facility.phone}`}
              className="text-(--ijl-purple) hover:underline"
            >
              <bdi dir="ltr">{facility.phoneDisplay}</bdi>
            </a>
          </div>
        )}
        {sanitizeUrl(facility.url) && (
          <div className="flex items-center gap-2 pt-2">
            <ExternalLink className="h-4 w-4 shrink-0 text-(--ijl-text-secondary)" aria-hidden />
            <a
              href={sanitizeUrl(facility.url)!}
              target="_blank"
              rel="noopener noreferrer"
              className="min-w-0 break-words text-(--ijl-purple) hover:underline"
            >
              <bdi dir="ltr">{facility.urlDisplay}</bdi>
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
