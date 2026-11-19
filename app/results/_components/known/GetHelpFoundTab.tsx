"use client";

import { useLanguage } from "@/lib/i18n/LanguageContext";
import type { LocalOrg } from "@/server/types";
import OrgCard from "@/components/OrgCard";
import GetHelpHeader from "../GetHelpHeader";

export default function GetHelpFoundTab({
  orgs,
}: {
  orgs: LocalOrg[];
}) {
  const { t } = useLanguage();
  return (
    <div className="space-y-6">
      <GetHelpHeader
        heading={t("resultsKnown.help.heading")}
        intro={t("resultsKnown.help.found.intro")}
        badge={t("resultsKnown.help.found.badge")}
        expectTitle={t("resultsKnown.help.expect.title")}
        expectItems={[1, 2, 3].map((n) => ({
          bold: t(`resultsKnown.help.expect.p${n}.bold`),
          body: t(`resultsKnown.help.expect.p${n}.body`),
        }))}
      />

      <div className="space-y-4">
        {orgs.map((org) => (
          <OrgCard key={org.id} org={org} />
        ))}
      </div>
    </div>
  );
}
