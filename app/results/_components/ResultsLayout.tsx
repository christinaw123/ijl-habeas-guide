"use client";

import { useEffect, useLayoutEffect, useRef, type ComponentType, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Pencil } from "lucide-react";
import BackButton from "@/components/layout/BackButton";

export type ResultsTab<T extends string> = {
  id: T;
  label: string;
  icon?: ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
};

export type LocationBadge = {
  label: string;
  value: string;
  ariaLabel: string;
  href: string;
};

// Shared frame for both results views: back link, title, the "arrested in" /
// "detained in" badges, intro, the tab bar, and the
// active tab's content. Each view supplies its own tabs and content.
export default function ResultsLayout<T extends string>({
  backHref,
  backLabel,
  title,
  badges,
  intro,
  tabs,
  activeTab,
  onTabChange,
  children,
}: {
  backHref: string;
  backLabel: string;
  title: string;
  badges: LocationBadge[];
  intro: string;
  tabs: ResultsTab<T>[];
  activeTab: T;
  onTabChange: (tab: T) => void;
  children: ReactNode;
}) {
  const router = useRouter();
  const tablistRef = useRef<HTMLDivElement>(null);

  // Same as QuestionLayout: the page renders after the saved flow loads, too late
  // for Next's own scroll-to-top, so open the results at the top.
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Links at the bottom of a tab switch tabs while the page is scrolled down;
  // bring the tab bar back into view so the new tab starts at its top. Clicks on
  // the tab bar itself leave the page alone (the bar is already on screen).
  useEffect(() => {
    const tablist = tablistRef.current;
    if (tablist && tablist.getBoundingClientRect().top < 0) {
      tablist.scrollIntoView({ block: "start", behavior: "smooth" });
    }
  }, [activeTab]);

  return (
    <div className="bg-white">
      <BackButton href={backHref} label={backLabel} />
      <div className="flex-1 px-4 py-8 sm:py-12">
        <div className="mx-auto max-w-2xl">
          {/* Title */}
          <h1 className="oswald text-[36px] font-medium leading-[42px] text-(--ijl-title)">
            {title}
          </h1>

          {/* Location badges: clicking one goes back to edit that answer */}
          <div className="space-y-2 pt-4">
            {badges.map((badge) => (
              <button
                key={badge.label}
                onClick={() => router.push(badge.href)}
                className="flex w-fit items-center gap-1 rounded-full bg-(--ijl-callout-bg) py-1.5 ps-4 pe-2 font-proxima text-[14px] leading-5 transition-[filter] hover:brightness-95"
                aria-label={badge.ariaLabel}
              >
                <span className="text-(--ijl-swirl)">{badge.label}</span>
                <span className="font-bold text-(--ijl-purple)">{badge.value}</span>
                <span className="ps-1">
                  <Pencil className="h-4 w-4 text-(--ijl-purple)" aria-hidden />
                </span>
              </button>
            ))}
          </div>

          {/* Intro */}
          <p className="pt-6 font-proxima text-[18px] leading-[27px] text-foreground">
            {intro}
          </p>

          {/* Tab bar: on phones the tabs split the width and stack icon over label */}
          <div ref={tablistRef} role="tablist" className="mt-6 flex overflow-x-auto border-b border-(--ijl-tab-border)">
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={active}
                  onClick={() => onTabChange(tab.id)}
                  className={[
                    "flex min-w-0 flex-1 flex-col items-center justify-center gap-1 border-b-4 px-2 py-3 text-center font-proxima text-[16px] leading-6 transition-colors sm:flex-none sm:shrink-0 sm:flex-row sm:gap-2.5 sm:whitespace-nowrap sm:px-[30px] sm:py-[18px]",
                    active
                      ? "border-(--ijl-swirl) font-bold text-(--ijl-purple)"
                      : "border-transparent font-medium text-(--ijl-text-secondary) hover:text-(--ijl-purple)",
                  ].join(" ")}
                >
                  {Icon && <Icon className="h-4 w-4 shrink-0" aria-hidden />}
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Active tab */}
          <div className="pt-6 pb-12">{children}</div>
        </div>
      </div>
    </div>
  );
}
