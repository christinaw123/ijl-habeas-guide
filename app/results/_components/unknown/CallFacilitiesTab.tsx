"use client";

import { Fragment, useState } from "react";
import { Phone, Globe, MapPin, ChevronDown, Info } from "lucide-react";
import Modal from "@/components/Modal";
import { Spinner } from "@/components/ui/spinner";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { sanitizeUrl } from "@/lib/utils";
import type { Tab, Facility } from "@/app/results/_lib/types";
import TimingBadge from "./TimingBadge";
import FoundCallout from "./FoundCallout";

// Facilities are revealed this many at a time ("Show more places").
const PAGE_SIZE = 5;

const ACCORDION_HEADING = "pt-6 text-[20px] font-bold leading-7";

export default function CallFacilitiesTab({
  facilities,
  holdRooms,
  noLocalArrests,
  accordionOpen,
  onToggleAccordion,
  onNavigate,
}: {
  facilities: Facility[] | null;
  holdRooms: Facility[] | null;
  noLocalArrests: boolean;
  accordionOpen: boolean;
  onToggleAccordion: () => void;
  onNavigate: (tab: Tab) => void;
}) {
  const { t } = useLanguage();
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [openHoldRoom, setOpenHoldRoom] = useState<Facility | null>(null);
  // No hold room in the arrest county: skip "Right after arrest" and reword the list intro.
  const hasHoldRooms = (holdRooms?.length ?? 0) > 0;
  const remaining = (facilities?.length ?? 0) - visibleCount;
  return (
    <div>
      {/* Shown only when ICE records show no arrests in the arrest county last year */}
      {noLocalArrests && (
        <div className="mb-6 flex items-start gap-3 rounded-2xl bg-(--ijl-info-bg) px-4 py-3 font-proxima text-[16px] leading-[23px] text-(--ijl-info-text)">
          <Info className="mt-1 h-4 w-4 shrink-0" aria-hidden />
          <p>{t("resultsUnknown.callFacilities.noLocalArrests")}</p>
        </div>
      )}

      <h2 className="oswald pb-4 text-[24px] font-medium leading-[31px] ijl-title-color">
        {t("resultsUnknown.callFacilities.heading")}
      </h2>

      {/* Wait for the data: whether there's a hold room changes both sections */}
      {holdRooms !== null && (
        <>
          {/* Right after arrest: the hold rooms most people arrested here go to first */}
          {hasHoldRooms && (
            <>
              <div className="py-4">
                <TimingBadge size="md">
                  {t("resultsUnknown.callFacilities.holdRoom.badge")}
                </TimingBadge>
              </div>
              <p className="pb-3 font-proxima text-[16px] leading-[23px] text-foreground">
                {t("resultsUnknown.callFacilities.holdRoom.body.prefix")}{" "}
                <strong className="font-bold">
                  {t("resultsUnknown.callFacilities.holdRoom.body.almostAll")}
                </strong>{" "}
                {t("resultsUnknown.callFacilities.holdRoom.body.middle")}{" "}
                {/* "the A or the B" / "the A, the B or the C"; each name opens its own modal */}
                {holdRooms.map((f, i) => (
                  <Fragment key={f.id}>
                    {i > 0 &&
                      (i === holdRooms.length - 1
                        ? ` ${t("resultsUnknown.callFacilities.holdRoom.body.or")} `
                        : `${t("resultsUnknown.callFacilities.holdRoom.body.comma")} `)}
                    <InlineAction
                      onClick={() => setOpenHoldRoom(f)}
                      className="font-medium text-(--ijl-purple) underline hover:no-underline"
                    >
                      {f.name}
                    </InlineAction>
                  </Fragment>
                ))}
                {t("resultsUnknown.callFacilities.holdRoom.body.suffix")}
              </p>
            </>
          )}

          {/* Then: call the list */}
          <div className={hasHoldRooms ? "pt-6 pb-4" : "py-4"}>
            <TimingBadge size="md">
              {t(
                hasHoldRooms
                  ? "resultsUnknown.callFacilities.callList.badge"
                  : "resultsUnknown.callFacilities.callList.badge.noHoldRoom",
              )}
            </TimingBadge>
          </div>
          <p className="pb-3 font-proxima text-[16px] leading-[23px] text-foreground">
            <strong className="font-bold">
              {t("resultsUnknown.callFacilities.callList.lead")}
            </strong>{" "}
            {t(
              hasHoldRooms
                ? "resultsUnknown.callFacilities.callList.body"
                : "resultsUnknown.callFacilities.callList.body.noHoldRoom",
            )}
          </p>
        </>
      )}
      {/* Accordion: How to call */}
      <div className="mt-6 mb-3 overflow-hidden rounded-2xl bg-(--ijl-callout-bg)">
        <button
          onClick={onToggleAccordion}
          className="flex w-full items-start justify-between gap-4 px-6 py-4 text-start font-proxima text-[16px] font-bold leading-[23px] text-(--ijl-callout-title)"
          aria-expanded={accordionOpen}
        >
          {t("resultsUnknown.callFacilities.accordion.title")}
          <ChevronDown
            className={`mt-0.5 h-4 w-4 shrink-0 transition-transform ${
              accordionOpen ? "rotate-180" : ""
            }`}
            aria-hidden
          />
        </button>
        {accordionOpen && (
          <div className="px-6 pb-6 font-proxima text-[16px] leading-6 text-(--ijl-callout-title)">
            <ul className="list-disc space-y-2 ps-5">
              <li className="font-bold">
                {t("resultsUnknown.callFacilities.accordion.rights.1")}
              </li>
              <li>{t("resultsUnknown.callFacilities.accordion.rights.2")}</li>
              <li>{t("resultsUnknown.callFacilities.accordion.rights.3")}</li>
            </ul>
            <h4 className={ACCORDION_HEADING}>
              {t("resultsUnknown.callFacilities.accordion.whatToSay")}
            </h4>
            <p className="mt-3 rounded-lg bg-(--ijl-border) px-4 py-4 italic">
              {t("resultsUnknown.callFacilities.accordion.script")}
            </p>
            <h4 className={ACCORDION_HEADING}>
              {t("resultsUnknown.callFacilities.accordion.tips.label")}
            </h4>
            <ul className="mt-3 list-disc space-y-2 ps-5">
              {[1, 2, 3, 4].map((n) => (
                <li key={n}>
                  {t(`resultsUnknown.callFacilities.accordion.tips.${n}`)}
                </li>
              ))}
            </ul>
            <h4 className={ACCORDION_HEADING}>
              {t("resultsUnknown.callFacilities.accordion.noAnswer.title")}
            </h4>
            <p className="mt-3">
              {t("resultsUnknown.callFacilities.accordion.noAnswer.body")}
            </p>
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
        <ol className="space-y-4 pt-6">
          {facilities.slice(0, visibleCount).map((f, i) => (
            <li key={f.id}>
              <FacilityCard facility={f} rank={i + 1} />
            </li>
          ))}
        </ol>
      )}
      {remaining > 0 && (
        <div className="pt-6">
          <button
            type="button"
            onClick={() => setVisibleCount((n) => n + PAGE_SIZE)}
            className="inline-flex w-fit items-center justify-center gap-2 whitespace-nowrap rounded-full border-2 border-(--ijl-purple) bg-white px-3 py-2 font-proxima text-[14px] font-bold leading-5 text-(--ijl-purple) outline-none transition-[background-color,color,transform] duration-150 ease-in-out hover:bg-(--ijl-contact-bg) hover:text-(--ijl-title) focus-visible:bg-(--ijl-contact-bg) focus-visible:text-(--ijl-title) focus-visible:ring-[3px] focus-visible:ring-ring/50 active:scale-[0.97] active:bg-(--ijl-contact-bg) active:text-(--ijl-title)"
          >
            {t("resultsUnknown.callFacilities.showMore").replace(
              "{n}",
              String(Math.min(PAGE_SIZE, remaining)),
            )}
            <ChevronDown className="h-4 w-4 shrink-0" aria-hidden />
          </button>
        </div>
      )}

      {/* Next steps */}
      <div className="grid gap-3 pt-6 sm:grid-cols-2">
        <FoundCallout />
        <div className="rounded-2xl bg-(--ijl-callout-bg) px-4 py-3 font-proxima text-[16px] leading-[23px]">
          <p className="pb-1 font-bold leading-[22px] text-(--ijl-callout-title)">
            {t("resultsUnknown.callFacilities.notFound.title")}
          </p>
          <p className="text-(--ijl-purple)">
            {t("resultsUnknown.callFacilities.notFound.prefix")}{" "}
            <InlineAction
              onClick={() => onNavigate("search-online")}
              className="underline hover:no-underline"
            >
              {t("resultsUnknown.callFacilities.notFound.link")}
            </InlineAction>
            {t("resultsUnknown.callFacilities.notFound.suffix")}
          </p>
        </div>
      </div>

      <Modal
        open={openHoldRoom !== null}
        onClose={() => setOpenHoldRoom(null)}
        title={openHoldRoom?.name ?? ""}
      >
        {openHoldRoom && (
          <FacilityContact facility={openHoldRoom} showUrl={false} />
        )}
        <p className="pt-4 font-proxima text-[16px] leading-[23px] text-foreground">
          {t("resultsUnknown.callFacilities.holdRoom.modal.note")}
        </p>
        <div className="mt-6 rounded-2xl bg-(--ijl-alert-bg) px-6 py-4 font-proxima text-[16px] leading-[23px] text-(--ijl-alert-text)">
          <p className="pb-2 font-bold">
            {t("resultsUnknown.callFacilities.holdRoom.modal.caution.title")}
          </p>
          <p>
            {t("resultsUnknown.callFacilities.holdRoom.modal.caution.body")}
          </p>
        </div>
      </Modal>
    </div>
  );
}

function FacilityCard({
  facility,
  rank,
}: {
  facility: Facility;
  rank: number;
}) {
  return (
    <div className="rounded-[10px] bg-(--ijl-card-gray) p-6">
      <div className="flex items-center gap-3">
        <span
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-(--ijl-rank-bg) font-proxima text-[16px] font-bold leading-[23px] text-[#FCFCFC]"
          aria-hidden
        >
          {rank}
        </span>
        <h3 className="font-proxima text-[18px] font-bold leading-[25px] text-foreground">
          {facility.name}
        </h3>
      </div>
      <FacilityContact facility={facility} className="ps-11 pt-3" />
    </div>
  );
}

// Address, phone and (optionally) website lines, shared by the cards and the hold room modal.
function FacilityContact({
  facility,
  showUrl = true,
  className = "",
}: {
  facility: Facility;
  showUrl?: boolean;
  className?: string;
}) {
  const url = showUrl ? sanitizeUrl(facility.url) : null;
  return (
    <div className={`font-proxima text-[16px] leading-[23px] ${className}`}>
      <div className="flex items-start gap-2">
        <MapPin
          className="mt-1 h-4 w-4 shrink-0 text-(--ijl-text-secondary)"
          aria-hidden
        />
        <div className="text-(--ijl-text-secondary)">
          {facility.address.map((line) => (
            <div key={line}>
              <bdi dir="ltr">{line}</bdi>
            </div>
          ))}
        </div>
      </div>
      {facility.phone && (
        <div className="flex items-center gap-2 pt-2">
          <Phone
            className="h-4 w-4 shrink-0 text-(--ijl-purple)"
            aria-hidden
          />
          <a
            href={`tel:${facility.phone}`}
            className="text-(--ijl-purple) hover:underline"
          >
            <bdi dir="ltr">{facility.phoneDisplay}</bdi>
          </a>
        </div>
      )}
      {url && (
        <div className="flex items-center gap-2 pt-2">
          <Globe
            className="h-4 w-4 shrink-0 text-(--ijl-purple)"
            aria-hidden
          />
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="min-w-0 break-words text-(--ijl-purple) hover:underline"
          >
            <bdi dir="ltr">{facility.urlDisplay}</bdi>
          </a>
        </div>
      )}
    </div>
  );
}

// A button that flows like text. A real <button> renders inline-block, so punctuation
// right after it (", and later…", ".") can wrap onto its own line; an <a> doesn't.
function InlineAction({
  onClick,
  className,
  children,
}: {
  onClick: () => void;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href="#"
      role="button"
      onClick={(e) => {
        e.preventDefault();
        onClick();
      }}
      onKeyDown={(e) => {
        if (e.key === " ") {
          e.preventDefault();
          onClick();
        }
      }}
      className={className}
    >
      {children}
    </a>
  );
}
