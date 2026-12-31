"use client";

import { useLayoutEffect, type ComponentType, type ReactNode } from "react";
import BackButton from "@/components/layout/BackButton";
import { GOLD_PILL_CLASS, GOLD_PILL_HOVER_CLASS } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// Shared frame for the flow's question pages (/arrest, /detention, /facility):
// back link, icon + question heading, a centered 600px form card ending in the
// gold pill Continue button, and an optional slot below the card.
export default function QuestionLayout({
  backHref,
  backLabel,
  icon: Icon,
  title,
  continueLabel,
  canContinue,
  onContinue,
  children,
  belowCard,
}: {
  backHref: string;
  backLabel: string;
  icon: ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  title: string;
  continueLabel: string;
  canContinue: boolean;
  onContinue: () => void;
  children: ReactNode;
  belowCard?: ReactNode;
}) {
  // Pages render nothing until the saved flow is read, so Next's scroll-to-top on
  // navigation finds no content and keeps the old scroll position (e.g. arriving
  // from the bottom of /results). Start every question at the top.
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="bg-white">
      <BackButton href={backHref} label={backLabel} />

      <div className="px-4 py-8 sm:py-12">
        <div className="mx-auto max-w-2xl text-center">
          <Icon className="mx-auto h-12 w-12 text-(--ijl-light-gold-200)" aria-hidden />
          <h1 className="oswald pt-4 text-[36px] font-medium leading-[42px] text-(--ijl-title)">
            {title}
          </h1>
        </div>

        <div className="mx-auto max-w-150 pt-6">
          <div className="rounded-2xl border border-(--ijl-border) bg-white p-6 shadow-sm sm:p-8">
            <div className="space-y-6">{children}</div>

            {/* aria-disabled (not disabled) so a click can still reveal validation errors */}
            <div className="flex justify-center pt-8">
              <button
                type="button"
                onClick={onContinue}
                aria-disabled={!canContinue}
                className={cn(
                  "min-w-62.5",
                  GOLD_PILL_CLASS,
                  canContinue ? GOLD_PILL_HOVER_CLASS : "cursor-not-allowed opacity-50"
                )}
              >
                {continueLabel}
              </button>
            </div>
          </div>

          {belowCard}
        </div>
      </div>
    </div>
  );
}

// A labelled field inside the question card.
export function QuestionField({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-2">
      <label htmlFor={htmlFor} className="block font-proxima text-[14px] font-bold text-(--ijl-purple)">
        {label}
      </label>
      {children}
    </div>
  );
}

// "Don't see the …?" link under the card; once clicked, it is replaced by a
// help panel holding `children`.
export function QuestionHelp({
  linkLabel,
  open,
  onOpen,
  children,
}: {
  linkLabel: string;
  open: boolean;
  onOpen: () => void;
  children: ReactNode;
}) {
  return open ? (
    <div className="mt-6 rounded-2xl border border-(--ijl-border) bg-(--ijl-cta-bg) p-6 font-proxima text-sm text-foreground">
      {children}
    </div>
  ) : (
    <div className="pt-6 text-center">
      <button
        type="button"
        onClick={onOpen}
        className="font-proxima text-sm text-(--ijl-accent) hover:underline"
      >
        {linkLabel}
      </button>
    </div>
  );
}

// Inline validation message under a field or the options.
export function QuestionError({ children }: { children: ReactNode }) {
  return <p className="font-proxima text-sm text-red-600">{children}</p>;
}
