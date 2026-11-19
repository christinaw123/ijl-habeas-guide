"use client";

import QuestionLayout, { QuestionError, QuestionField, QuestionHelp } from "@/components/layout/QuestionLayout";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useFlowState } from "@/lib/flow/useFlowState";
import { MapPin } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { STATE_ABBREVIATIONS } from "@/lib/constants/stateAbbreviations";
import { CityCombobox } from "@/components/ui/city-combobox";
import { StateCombobox } from "@/components/ui/state-combobox";
import { ROUTES } from "@/lib/routes";

export default function ArrestPage() {
  const router = useRouter();
  const { flow, setFlow, hydrated } = useFlowState();
  const [touched, setTouched] = useState(false);
  const [showCityHelp, setShowCityHelp] = useState(false);
  const { t } = useLanguage();

  if (!hydrated) return null;

  const stateValid = (flow.arrest.state ?? "").trim().length > 0;
  const cityValid = !!flow.arrest.city;
  const canContinue = stateValid && cityValid;
  const stateAbbr = STATE_ABBREVIATIONS[flow.arrest.state ?? ""] ?? "";

  const onContinue = () => {
    setTouched(true);
    if (!canContinue) return;
    router.push(ROUTES.detention);
  };

  return (
    <QuestionLayout
      backHref={ROUTES.home}
      backLabel={t("arrest.back")}
      icon={MapPin}
      title={t("arrest.title")}
      continueLabel={t("arrest.continue")}
      canContinue={canContinue}
      onContinue={onContinue}
      belowCard={
        // Not every place is in the list; point people to the nearest one
        // instead of adding a free-text field.
        stateAbbr && (
          <QuestionHelp
            linkLabel={t("arrest.help.cityNotListed")}
            open={showCityHelp}
            onOpen={() => setShowCityHelp(true)}
          >
            <p>{t("arrest.help.cityNotListed.note")}</p>
          </QuestionHelp>
        )
      }
    >
      <QuestionField label={t("arrest.state.label")} htmlFor="arrest-state">
        <StateCombobox
          id="arrest-state"
          value={flow.arrest.state ?? null}
          placeholder={t("arrest.state.placeholder")}
          onValueChange={(value) =>
            setFlow((prev) => ({
              ...prev,
              arrest: { state: value, city: null, county_codes: null },
            }))
          }
          onClear={() =>
            setFlow((prev) => ({
              ...prev,
              arrest: { state: "", city: null, county_codes: null },
            }))
          }
        />
        {touched && !stateValid && <QuestionError>{t("arrest.state.error")}</QuestionError>}
      </QuestionField>

      {/* City (only shown once a state is selected) */}
      {stateAbbr && (
        <QuestionField label={t("arrest.city.label")} htmlFor="arrest-city">
          <CityCombobox
            id="arrest-city"
            value={flow.arrest.city}
            stateAbbr={stateAbbr}
            placeholder={t("arrest.city.placeholder")}
            onValueChange={(city, countyCodes) =>
              setFlow((prev) => ({
                ...prev,
                arrest: { ...prev.arrest, city, county_codes: countyCodes },
              }))
            }
            onClear={() =>
              setFlow((prev) => ({
                ...prev,
                arrest: { ...prev.arrest, city: null, county_codes: null },
              }))
            }
          />
          {touched && !cityValid && <QuestionError>{t("arrest.city.error")}</QuestionError>}
        </QuestionField>
      )}
    </QuestionLayout>
  );
}
