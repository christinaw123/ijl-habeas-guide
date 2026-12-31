"use client";

import { useEffect, useState } from "react";
import { Phone, Search, Users } from "lucide-react";
import Modal from "@/components/Modal";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import type { FlowState } from "@/lib/flow/types";
import type { LocalOrg, UnknownResultsData } from "@/server/types";
import { ROUTES } from "@/lib/routes";
import type { Facility, Tab } from "@/app/results/_lib/types";
import { toFacility } from "@/app/results/_lib/mappers";
import SearchOnlineTab from "./SearchOnlineTab";
import CallFacilitiesTab from "./CallFacilitiesTab";
import GetHelpTab from "./GetHelpTab";
import ResultsLayout, { type ResultsTab } from "../ResultsLayout";

// Results when the user doesn't know where the person is held.
export default function UnknownResults({ flow }: { flow: FlowState }) {
  const { t } = useLanguage();

  const [activeTab, setActiveTab] = useState<Tab>("call-facilities");
  const [accordionOpen, setAccordionOpen] = useState(false);
  const [aNumberOpen, setANumberOpen] = useState(false);
  const [facilities, setFacilities] = useState<Facility[] | null>(null);
  const [orgs, setOrgs] = useState<LocalOrg[] | null>(null);
  const [holdRooms, setHoldRooms] = useState<Facility[] | null>(null);
  const [noLocalArrests, setNoLocalArrests] = useState(false);

  useEffect(() => {
    if (!flow.arrest.state) return;
    const params = new URLSearchParams({ state: flow.arrest.state });
    if (flow.arrest.county_codes?.length) {
      params.set("countyCodes", flow.arrest.county_codes.join(","));
    }
    if (flow.arrest.city) {
      params.set("city", flow.arrest.city);
    }
    fetch(`/api/results/unknown?${params}`)
      .then((r) => (r.ok ? r.json() : { facilities: [], fieldOffice: null, orgs: [] }))
      .then(({ facilities, orgs, holdRooms, noLocalArrests }: UnknownResultsData) => {
        setFacilities(facilities.map(toFacility));
        setOrgs(orgs);
        setHoldRooms((holdRooms ?? []).map(toFacility));
        setNoLocalArrests(noLocalArrests ?? false);
      })
      .catch(() => {
        setFacilities([]);
        setHoldRooms([]);
        setOrgs([]);
      });
  }, [flow.arrest.state, flow.arrest.county_codes, flow.arrest.city]);

  const arrestLocation = flow.arrest.city
    ? `${flow.arrest.city}, ${flow.arrest.state}`
    : flow.arrest.state;

  const TABS: ResultsTab<Tab>[] = [
    { id: "call-facilities", label: t("resultsUnknown.tabs.callFacilities"), icon: Phone },
    { id: "search-online", label: t("resultsUnknown.tabs.searchOnline"), icon: Search },
    { id: "get-help", label: t("resultsUnknown.tabs.getHelp"), icon: Users },
  ];

  return (
    <>
      <ResultsLayout
        backHref={ROUTES.detention}
        backLabel={t("resultsUnknown.back")}
        title={t("resultsUnknown.title")}
        badges={[
          {
            label: t("resultsUnknown.arrestedIn"),
            value: arrestLocation,
            ariaLabel: t("resultsUnknown.editLocation"),
            href: ROUTES.arrest,
          },
        ]}
        intro={t("resultsUnknown.intro")}
        tabs={TABS}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      >
        {/* ── Tab: Call Facilities ───────────────────────────────────── */}
        {activeTab === "call-facilities" && (
          <CallFacilitiesTab
            facilities={facilities}
            holdRooms={holdRooms}
            noLocalArrests={noLocalArrests}
            accordionOpen={accordionOpen}
            onToggleAccordion={() => setAccordionOpen((v) => !v)}
            onNavigate={setActiveTab}
          />
        )}

        {/* ── Tab: Search Online ────────────────────────────────────── */}
        {activeTab === "search-online" && (
          <SearchOnlineTab onANumberClick={() => setANumberOpen(true)} />
        )}

        {/* ── Tab: Get Help ─────────────────────────────────────────── */}
        {activeTab === "get-help" && (
          <GetHelpTab orgs={orgs} />
        )}
      </ResultsLayout>

      {/* ── Modal: What is an A-number ──────────────────────────────── */}
      <Modal
        open={aNumberOpen}
        onClose={() => setANumberOpen(false)}
        title={t("resultsUnknown.modal.aNumber.title")}
        maxWidth="max-w-2xl"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* Document illustration */}
          <div className="flex items-center justify-center">
            <div className="border border-(--ijl-border) rounded-lg p-6 w-full max-w-[280px] bg-white">
              <div className="flex justify-center mb-4">
                <div className="w-16 h-16 rounded-full border-2 border-gray-300 bg-gray-50" />
              </div>
              <div className="h-4 bg-gray-200 rounded mb-6 w-3/4 mx-auto" />
              <div className="border-2 border-dashed border-amber-400 bg-amber-50 rounded-lg p-4 mb-6">
                <div className="text-amber-700 font-proxima text-[12px] font-medium mb-1">
                  {t("resultsUnknown.modal.aNumber.fileNo")}
                </div>
                <div className="text-amber-900 font-proxima text-[18px] font-bold">
                  A-123-456-789
                </div>
              </div>
              <div className="space-y-2">
                <div className="h-3 bg-gray-200 rounded w-full" />
                <div className="h-3 bg-gray-200 rounded w-full" />
                <div className="h-3 bg-gray-200 rounded w-4/5" />
              </div>
            </div>
          </div>
          {/* Text */}
          <div className="space-y-4">
            <p className="font-proxima text-base text-foreground">
              {t("resultsUnknown.modal.aNumber.p1")}
            </p>
            <p className="font-proxima text-base text-foreground">
              {t("resultsUnknown.modal.aNumber.p2")}
            </p>
            <div className="bg-[#F5F5F4] rounded-lg p-4">
              <p className="font-proxima text-base text-foreground">
                <span className="font-bold">
                  {t("resultsUnknown.modal.aNumber.noNumber")}
                </span>{" "}
                {t("resultsUnknown.modal.aNumber.noNumberDesc")}
              </p>
            </div>
          </div>
        </div>
      </Modal>

    </>
  );
}
