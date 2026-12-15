import React from "react";
import { useTranslation } from "../context/LanguageContext";

const SecurityNote = ({ light = false }) => {
  const { t } = useTranslation();

  return (
    <div
      className={`mt-auto pt-8 flex items-center justify-center gap-1.5 text-xs sm:text-sm select-none ${
        light ? "text-[#6b7280]" : "text-white/45"
      }`}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        className="w-4 h-4 shrink-0"
        aria-hidden="true"
      >
        <rect x="5" y="11" width="14" height="9" rx="2" />
        <path d="M8 11V7.5a4 4 0 0 1 8 0V11" />
      </svg>
      <span>{t("info.protectedNote")}</span>
    </div>
  );
};

export default SecurityNote;
