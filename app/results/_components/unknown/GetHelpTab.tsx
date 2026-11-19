"use client";

import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import OrgCard from "@/components/OrgCard";
import GetHelpHeader from "../GetHelpHeader";
import type { Tab } from "@/app/results/_lib/types";
import type { LocalOrg } from "@/server/types";

export default function GetHelpTab({
  orgs,
  onNavigate,
}: {
  orgs: LocalOrg[] | null;
  onNavigate: (tab: Tab) => void;
}) {
  const { t } = useLanguage();
  return (
    <div className="space-y-6">
      <GetHelpHeader
        heading={t("resultsUnknown.getHelp.heading")}
        intro={t("resultsUnknown.getHelp.intro")}
        badge={t("resultsUnknown.getHelp.badge")}
        expectTitle={t("resultsUnknown.getHelp.expect.title")}
        expectItems={[1, 2, 3].map((n) => ({
          bold: t(`resultsUnknown.getHelp.expect.p${n}.bold`),
          body: t(`resultsUnknown.getHelp.expect.p${n}.body`),
        }))}
      />

      {/* Org cards */}
      {orgs === null ? (
        <Spinner className="py-8" />
      ) : orgs.length === 0 ? (
        <p className="font-proxima text-base text-(--ijl-muted)">
          {t("resultsUnknown.getHelp.noResults")}
        </p>
      ) : (
      <div className="space-y-4">
        {orgs.map((org) => (
          <OrgCard key={org.id} org={org} />
        ))}
      </div>
      )}

      {/* Bottom nav */}
      <div className="pt-2">
        <Button variant="ghost" onClick={() => onNavigate("search-online")}>
          <ArrowLeft className="w-4 h-4 rtl:-scale-x-100" />
          {t("resultsUnknown.nav.back")}
        </Button>
      </div>
    </div>
  );
}
