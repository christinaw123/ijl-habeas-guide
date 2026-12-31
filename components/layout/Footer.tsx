"use client";

import { useLanguage } from "@/lib/i18n/LanguageContext";

export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="bg-(--ijl-light-blue-800) py-8 px-4 w-full">
      <div className="max-w-128 mx-auto flex flex-col gap-6">
        <p className="font-proxima font-normal text-[14px] leading-5 text-(--ijl-light-purple-200) text-center">
          {t("footer.legal")}
        </p>

        <p className="font-proxima font-normal text-[12px] leading-4.5 text-(--ijl-light-purple-200) text-center italic">
          {t("footer.translation")}
        </p>

        <p className="font-proxima font-normal text-[14px] leading-5 text-(--ijl-light-purple-200) text-center">
          <span className="font-semibold">{t("footer.org")}</span>{" "}
          <a
            href="https://docs.google.com/forms/d/e/1FAIpQLSerpF7ql4kyrBXOv9j3J8VRtx-G1QLl7tGPwG0CA-acNGnhyQ/viewform"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-(--ijl-light-gold-200) hover:underline"
          >
            {t("footer.org.link")}
          </a>
        </p>

        <div className="h-px bg-(--ijl-accent) w-full" />

        <p className="font-proxima font-normal text-[12px] leading-4.5 text-(--ijl-muted-on-dark) text-center">
          {t("footer.copyright")}
        </p>
      </div>
    </footer>
  );
}
