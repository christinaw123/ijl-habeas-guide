"use client";

import type { ReactNode } from "react";
import {
  Phone,
  Mail,
  Scale,
  Users,
  Globe,
  Languages,
  ExternalLink,
  MessageCircle,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { sanitizeUrl } from "@/lib/utils";
import type { LocalOrg } from "@/server/types";

// Org card for both results views' "Get help" tabs. Layout follows the Figma
// "Card - Org": badge, name, description, then a contact box holding the primary
// contact (intake form, else phone) with its response time, the other contacts
// (website, phone, email, languages), and the org's own instructions (action_text).
// Every section is optional and hidden when the sheet leaves it blank.

const displayUrl = (url: string) =>
  url.replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/$/, "");

const telHref = (phone: string) => `tel:${phone.replace(/\D/g, "")}`;

// Sheet values like "N/A" or "no address" mean blank.
const present = (v: string | null | undefined): v is string =>
  !!v && !/^(n\/?a|none|no \w+)$/i.test(v.trim());

function ContactRow({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <div className="flex items-start gap-2">
      <span className="flex h-5 shrink-0 items-center">{icon}</span>
      <div className="min-w-0 flex-1 font-proxima text-[14px] leading-5 text-foreground">
        {children}
      </div>
    </div>
  );
}

const iconClass = "h-4 w-4 text-(--ijl-purple)";
const linkClass =
  "font-semibold text-(--ijl-purple) hover:underline break-words";

export default function OrgCard({ org }: { org: LocalOrg }) {
  const { t, lang } = useLanguage();
  // Exact match on purpose: combined sheet types ("legal, social") render as general
  // until the badge design for them is decided (see CLAUDE.md).
  const isLegal = org.org_type === "legal";

  // A form listed per language (see server/orgForms.ts) follows the site language;
  // other languages get the English link in form_url.
  const formUrl = sanitizeUrl(org.form_urls?.[lang] ?? org.form_url ?? undefined);
  const siteUrl = sanitizeUrl(org.url ?? undefined);
  const phone = present(org.phone) ? org.phone : null;
  const email = present(org.email) ? org.email : null;
  const languages = present(org.languages) ? org.languages : null;
  const responseTime = present(org.response_time) ? org.response_time : null;
  // The sheet keeps special instructions in their own column so that block can be
  // changed or dropped on its own; the card shows them after the main instructions.
  const details =
    [org.action_text, org.special_instructions]
      .filter(present)
      .map((s) => s.trim())
      .join(" ") || null;
  const isWhatsApp = !!phone && /whatsapp/i.test(phone);

  // Primary contact: the intake form if there is one, otherwise the phone number.
  const primary: "form" | "phone" | null = formUrl ? "form" : phone ? "phone" : null;
  const showPhoneBelow = !!phone && primary !== "phone";
  const hasOthers = !!siteUrl || showPhoneBelow || !!email || !!languages;
  const hasContactBox = !!primary || hasOthers || !!details;

  return (
    <div className="w-full rounded-2xl border border-(--ijl-light-purple-200) bg-white p-6 shadow-sm">
      <div className="pb-6">
        <span className="inline-flex items-center gap-2 rounded-full bg-(--ijl-swirl) px-4 py-1.5">
          {isLegal ? (
            <Scale className="h-4 w-4 text-white" aria-hidden />
          ) : (
            <Users className="h-4 w-4 text-white" aria-hidden />
          )}
          <span className="oswald text-[12px] font-medium uppercase leading-[15px] tracking-[1px] text-white">
            {isLegal ? t("orgCard.legalSupport") : t("orgCard.generalSupport")}
          </span>
        </span>
      </div>

      <h3 className="font-proxima text-[20px] font-bold leading-6 text-(--ijl-purple)">
        {org.organization}
      </h3>

      {present(org.description) && (
        <p className="pt-4 font-proxima text-[16px] leading-[23px] text-foreground">
          {org.description}
        </p>
      )}

      {hasContactBox && (
        <div className="mt-6 rounded-2xl bg-(--ijl-contact-bg) p-4">
          {primary && (
            <div className="rounded-lg bg-white px-4 py-2">
              <div className="flex items-center gap-2">
                {primary === "form" ? (
                  <ExternalLink className={`${iconClass} shrink-0`} aria-hidden />
                ) : isWhatsApp ? (
                  <MessageCircle className="h-4 w-4 shrink-0 text-[#25D366]" aria-hidden />
                ) : (
                  <Phone className={`${iconClass} shrink-0`} aria-hidden />
                )}
                {primary === "form" ? (
                  <a
                    href={formUrl!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-proxima text-[18px] font-bold leading-[25px] text-(--ijl-purple) hover:underline"
                  >
                    {t("orgCard.intakeForm")}
                  </a>
                ) : (
                  <a
                    href={telHref(phone!)}
                    className="font-proxima text-[18px] font-bold leading-[25px] text-(--ijl-purple) hover:underline"
                  >
                    <bdi dir="ltr">{phone}</bdi>
                  </a>
                )}
              </div>
              {responseTime && (
                <p className="ps-6 font-proxima text-[14px] leading-5 text-foreground">
                  {responseTime}
                </p>
              )}
            </div>
          )}

          {hasOthers && (
            <div className={`space-y-2 ps-4 ${primary ? "pt-4" : ""}`}>
              {siteUrl && (
                <ContactRow icon={<Globe className={iconClass} aria-hidden />}>
                  <a href={siteUrl} target="_blank" rel="noopener noreferrer" className={linkClass}>
                    <bdi dir="ltr">{displayUrl(org.url!)}</bdi>
                  </a>
                </ContactRow>
              )}
              {showPhoneBelow && (
                <ContactRow
                  icon={
                    isWhatsApp ? (
                      <MessageCircle className="h-4 w-4 text-[#25D366]" aria-hidden />
                    ) : (
                      <Phone className={iconClass} aria-hidden />
                    )
                  }
                >
                  <a href={telHref(phone!)} className={linkClass}>
                    <bdi dir="ltr">{phone}</bdi>
                  </a>
                </ContactRow>
              )}
              {email && (
                <ContactRow icon={<Mail className={iconClass} aria-hidden />}>
                  <a href={`mailto:${email}`} className={`${linkClass} break-all`}>
                    {email}
                  </a>
                </ContactRow>
              )}
              {languages && (
                <ContactRow icon={<Languages className="h-4 w-4 text-foreground" aria-hidden />}>
                  {languages}
                </ContactRow>
              )}
            </div>
          )}

          {details && (
            <p
              className={`ps-4 font-proxima text-[14px] leading-5 text-foreground ${
                primary || hasOthers ? "pt-2" : ""
              }`}
            >
              {details}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
