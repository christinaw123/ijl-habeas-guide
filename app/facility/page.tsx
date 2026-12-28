"use client";

import QuestionLayout, { QuestionError, QuestionField, QuestionHelp } from "@/components/layout/QuestionLayout";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useFlowState } from "@/lib/flow/useFlowState";
import type { Facility } from "@/server/types";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { MapPin } from "lucide-react";
import { StateCombobox } from "@/components/ui/state-combobox";
import { Spinner } from "@/components/ui/spinner";
import { ROUTES } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { FIELD_INPUT_CLASS, SearchCombobox } from "@/components/ui/search-combobox";

export default function FacilityPage() {
  const router = useRouter();
  const { flow, setFlow, hydrated } = useFlowState();
  const [touched, setTouched] = useState(false);
  // "Don't see the facility name?": swap the dropdown for a free-text field
  // and show tips for finding the name.
  const [showManualEntry, setShowManualEntry] = useState(false);
  const [manualFacilityName, setManualFacilityName] = useState("");
  const { t } = useLanguage();

  useEffect(() => {
    if (!hydrated) return;
    if (!flow.arrest.state) router.replace(ROUTES.arrest);
    // knowsWhereHeld === false is allowed: users on the "where is the person?"
    // results can come back here once they find the facility.
    if (flow.detention.knowsWhereHeld === null) router.replace(ROUTES.detention);
  }, [hydrated, flow, router]);

  const [facilities, setFacilities] = useState<Facility[]>([]);
  // Tracks which detainedState value the current facilities list was fetched for.
  // Used to derive loadingFacilities without a synchronous setState in the effect.
  const [fetchedFor, setFetchedFor] = useState<string | null>(null);
  const loadingFacilities =
    !!flow.detention.detainedState &&
    fetchedFor !== flow.detention.detainedState;

  useEffect(() => {
    const detainedState = flow.detention.detainedState;
    if (!detainedState) return;

    let cancelled = false;
    fetch(`/api/facilities?state=${encodeURIComponent(detainedState)}`)
      .then((r) => (r.ok ? r.json() : []))
      .then((data: Facility[]) => {
        if (!cancelled) {
          setFacilities(data);
          setFetchedFor(detainedState);
        }
      })
      .catch(() => {
        if (!cancelled) setFetchedFor(detainedState);
      });

    return () => { cancelled = true; };
  }, [flow.detention.detainedState]);

  if (!hydrated) return null;

  const hasState = !!flow.detention.detainedState;
  const hasFacility = showManualEntry
    ? manualFacilityName.trim().length > 0
    : !!flow.detention.facilityId;
  const valid = hasState && hasFacility;

  const onContinue = () => {
    setTouched(true);
    if (!valid) return;

    // Submitting a facility means the user now knows where the person is held,
    // including users who came back from the "where is the person?" results.
    const manualName = showManualEntry ? manualFacilityName.trim() : "";
    setFlow((prev) => ({
      ...prev,
      detention: {
        ...prev.detention,
        knowsWhereHeld: true,
        facilityId: manualName || prev.detention.facilityId,
      },
    }));

    router.push(ROUTES.results);
  };

  const handleNotListed = () => {
    setShowManualEntry(true);
    setFlow((prev) => ({
      ...prev,
      detention: { ...prev.detention, facilityId: null },
    }));
  };

  const resetManualEntry = () => {
    setShowManualEntry(false);
    setManualFacilityName("");
  };

  return (
    <QuestionLayout
      backHref={ROUTES.detention}
      backLabel={t("facility.back")}
      icon={MapPin}
      title={t("facility.title")}
      continueLabel={t("facility.continue")}
      canContinue={valid}
      onContinue={onContinue}
      belowCard={
        hasState && (
          <QuestionHelp
            linkLabel={t("facility.help.notListed")}
            open={showManualEntry}
            onOpen={handleNotListed}
          >
            <h3 className="oswald mb-3 text-xl font-medium text-(--ijl-title)">
              {t("facility.guidance.title")}
            </h3>
            <div className="space-y-3">
              <p>{t("facility.guidance.intro")}</p>
              <ul className="list-disc space-y-2 ps-5">
                <li>{t("facility.guidance.tip1")}</li>
                <li>{t("facility.guidance.tip2")}</li>
                <li>{t("facility.guidance.tip3")}</li>
                <li>{t("facility.guidance.tip4")}</li>
                <li>{t("facility.guidance.tip5")}</li>
              </ul>
              <p className="mt-4">{t("facility.guidance.outro")}</p>
            </div>
          </QuestionHelp>
        )
      }
    >
      <QuestionField label={t("facility.state.label")} htmlFor="facility-state">
        <StateCombobox
          id="facility-state"
          includeTerritories
          value={flow.detention.detainedState ?? null}
          placeholder={t("facility.state.placeholder")}
          onValueChange={(value) => {
            setFlow((prev) => ({
              ...prev,
              detention: { ...prev.detention, detainedState: value || null, facilityId: null },
            }));
            resetManualEntry();
          }}
          onClear={() => {
            setFlow((prev) => ({
              ...prev,
              detention: { ...prev.detention, detainedState: null, facilityId: null },
            }));
            resetManualEntry();
          }}
        />
      </QuestionField>

      {/* Facility dropdown (replaced by a text field once "not listed" is chosen) */}
      {hasState && !showManualEntry && (
        <QuestionField label={t("facility.facility.label")} htmlFor="facility-name">
          <SearchCombobox
            id="facility-name"
            options={facilities.map((f) => ({ value: f.id, label: f.name }))}
            value={flow.detention.facilityId}
            placeholder={t("facility.facility.placeholder")}
            searchPlaceholder={t("facility.facility.search")}
            noResultsText={t("facility.facility.noResults")}
            clearLabel={t("facility.facility.clear")}
            loading={loadingFacilities ? <Spinner size="sm" className="py-3" /> : undefined}
            onValueChange={(value) =>
              setFlow((prev) => ({
                ...prev,
                detention: { ...prev.detention, facilityId: value || null },
              }))
            }
            onClear={() =>
              setFlow((prev) => ({
                ...prev,
                detention: { ...prev.detention, facilityId: null },
              }))
            }
          />
        </QuestionField>
      )}

      {hasState && showManualEntry && (
        <QuestionField label={t("facility.facility.manual.label")} htmlFor="manual-facility">
          <input
            id="manual-facility"
            type="text"
            value={manualFacilityName}
            onChange={(e) => setManualFacilityName(e.target.value.slice(0, 300))}
            maxLength={300}
            placeholder={t("facility.facility.manual.placeholder")}
            className={cn(FIELD_INPUT_CLASS, "text-foreground")}
          />
        </QuestionField>
      )}

      {touched && !valid && <QuestionError>{t("facility.error")}</QuestionError>}
    </QuestionLayout>
  );
}
