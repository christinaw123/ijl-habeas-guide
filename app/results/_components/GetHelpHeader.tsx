"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

// Top of the "Get Help" tab in both results views: heading, intro, the
// "Verified organizations" badge, and the "What to expect" accordion.
export default function GetHelpHeader({
  heading,
  intro,
  badge,
  expectTitle,
  expectItems,
}: {
  heading: string;
  intro: string;
  badge: string;
  expectTitle: string;
  expectItems: { bold: string; body: string }[];
}) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <h2 className="oswald text-[24px] font-medium leading-[31px] ijl-title-color">{heading}</h2>
      <p className="pt-2 font-proxima text-[16px] leading-6 text-foreground">{intro}</p>

      <div className="pt-6">
        <span className="inline-flex rounded-full bg-[#EFEFEF] px-4 py-1.5 font-proxima text-[12px] leading-[18px] text-foreground">
          {badge}
        </span>
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl bg-(--ijl-callout-bg)">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="flex w-full items-start justify-between gap-4 px-6 py-4 text-start font-proxima text-[16px] font-bold leading-6 text-(--ijl-callout-title)"
        >
          {expectTitle}
          <ChevronDown
            className={`mt-1 h-4 w-4 shrink-0 text-foreground transition-transform ${open ? "rotate-180" : ""}`}
            aria-hidden
          />
        </button>
        {open && (
          <div className="space-y-4 px-6 pb-6">
            {expectItems.map((item) => (
              <p key={item.bold} className="font-proxima text-base text-foreground">
                <span className="font-bold">{item.bold}</span> {item.body}
              </p>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
