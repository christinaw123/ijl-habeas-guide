"use client";

import QuestionLayout, { QuestionError } from "@/components/layout/QuestionLayout";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useFlowState } from "@/lib/flow/useFlowState";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { HelpCircle } from "lucide-react";
import { ROUTES } from "@/lib/routes";
import { cn } from "@/lib/utils";

export default function DetentionPage() {
  const router = useRouter();
  const { flow, setFlow, hydrated } = useFlowState();
  const [touched, setTouched] = useState(false);
  const { t } = useLanguage();

  useEffect(() => {
    if (!hydrated) return;
    if (!flow.arrest.state) router.replace(ROUTES.arrest);
  }, [hydrated, flow.arrest.state, router]);

  if (!hydrated) return null;

  const valid = flow.detention.knowsWhereHeld !== null;

  const onContinue = () => {
    setTouched(true);
    if (!valid) return;

    router.push(
      flow.detention.knowsWhereHeld ? ROUTES.facility : ROUTES.results
    );
  };

  const options = [
    { key: "detention.yes" as const, value: true },
    { key: "detention.no" as const, value: false },
  ];

  return (
    <QuestionLayout
      backHref={ROUTES.arrest}
      backLabel={t("detention.back")}
      icon={HelpCircle}
      title={t("detention.title")}
      continueLabel={t("detention.continue")}
      canContinue={valid}
      onContinue={onContinue}
    >
      <div role="radiogroup" aria-label={t("detention.title")} className="space-y-4">
        {options.map((opt) => {
          const selected = flow.detention.knowsWhereHeld === opt.value;
          return (
            <button
              key={opt.key}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() =>
                setFlow((prev) => ({
                  ...prev,
                  detention: {
                    ...prev.detention,
                    knowsWhereHeld: opt.value,
                    detainedState: opt.value ? prev.detention.detainedState : null,
                    facilityId: opt.value ? prev.detention.facilityId : null,
                  },
                }))
              }
              className={cn(
                "flex w-full items-center gap-3 rounded-lg border-2 p-4 text-start font-proxima text-base transition-colors",
                selected
                  ? "border-(--ijl-accent) bg-(--ijl-accent)/10"
                  : "border-(--ijl-border) bg-white hover:border-(--ijl-muted)"
              )}
            >
              {/* Radio circle */}
              <span
                className={cn(
                  "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2",
                  selected ? "border-(--ijl-accent)" : "border-(--ijl-muted)"
                )}
              >
                {selected && <span className="h-2.5 w-2.5 rounded-full bg-(--ijl-accent)" />}
              </span>
              <span className="text-foreground">{t(opt.key)}</span>
            </button>
          );
        })}
      </div>

      {touched && !valid && <QuestionError>{t("detention.error")}</QuestionError>}
    </QuestionLayout>
  );
}
