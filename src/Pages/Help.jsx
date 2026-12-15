import React from "react";
import { useNavigate } from "react-router-dom";
import BShell, { BLightLogo } from "../components/BShell";
import { useTranslation } from "../context/LanguageContext";

const Help = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  return (
    <BShell activeTab="help">
      <main className="w-full max-w-[500px] mx-auto px-4 pt-6 pb-8 flex flex-col items-center">
        <div className="w-full rounded-2xl bg-white border border-gray-100 shadow-[0_2px_14px_rgba(0,0,0,0.04)] p-6 flex flex-col items-center text-center">
          <div className="mb-5">
            <BLightLogo className="w-28" />
          </div>

          <h1 className="text-[#1f2937] text-lg sm:text-xl font-extrabold mb-2">
            {t("help.title")}
          </h1>
          <p className="text-[#6b7280] text-xs sm:text-sm leading-relaxed mb-6">
            {t("help.subtitle")}
          </p>

          <div className="w-full flex flex-col gap-3.5 text-start">
            {/* Email Card */}
            <div className="w-full rounded-xl border border-gray-200 bg-[#f9fafb] p-4 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#6b7280]">
                  {t("help.emailTitle")}
                </span>
                <span className="text-[#d8141c]">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    className="w-5 h-5"
                    aria-hidden="true"
                  >
                    <rect x="3" y="5" width="18" height="14" rx="2" />
                    <path d="m3 7 9 6 9-6" />
                  </svg>
                </span>
              </div>
              <p
                dir="ltr"
                className="text-[#1f2937] text-sm sm:text-base font-bold text-start"
              >
                {t("help.emailValue")}
              </p>
              <a
                href={`mailto:${t("help.emailValue")}`}
                className="mt-1 inline-flex items-center justify-center w-full py-2.5 rounded-xl bg-[#1f2937] hover:bg-[#111827] text-white text-xs sm:text-sm font-bold"
              >
                {t("help.emailAction")}
              </a>
            </div>

            {/* WhatsApp Card */}
            <div className="w-full rounded-xl border border-gray-200 bg-[#f9fafb] p-4 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#6b7280]">
                  {t("help.whatsappTitle")}
                </span>
                <span className="text-[#16a34a]">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    className="w-5 h-5"
                    aria-hidden="true"
                  >
                    <path d="M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20l1.2-5.1A8.5 8.5 0 1 1 21 11.5Z" />
                    <path d="M9.5 9.5c.3 1.7 2.3 3.7 4 4l1.3-1.1a1 1 0 0 1 1.1-.1l1.4.7a1 1 0 0 1 .5 1.1c-.2 1-1.1 1.7-2.2 1.7-3.4 0-7.4-4-7.4-7.4 0-1.1.7-2 1.7-2.2a1 1 0 0 1 1.1.5l.7 1.4a1 1 0 0 1-.1 1.1L9.5 9.5Z" />
                  </svg>
                </span>
              </div>
              <p
                dir="ltr"
                className="text-[#1f2937] text-sm sm:text-base font-bold text-start"
              >
                {t("help.whatsappValue")}
              </p>
              <a
                href="https://wa.me/966538634152"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-flex items-center justify-center w-full py-2.5 rounded-xl bg-[#16a34a] hover:bg-[#15803d] text-white text-xs sm:text-sm font-bold"
              >
                {t("help.whatsappAction")}
              </a>
            </div>

            {/* Working Hours */}
            <div className="w-full rounded-xl border border-gray-200 bg-[#f9fafb] p-4 flex flex-col gap-1">
              <span className="text-xs font-bold text-[#6b7280]">
                {t("help.hoursTitle")}
              </span>
              <p className="text-[#1f2937] text-xs sm:text-sm font-semibold">
                {t("help.hoursValue")}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate("/", { state: { activeTab: "home" } })}
            className="mt-6 w-full py-2.5 rounded-full bg-[#d8141c] hover:bg-[#b81017] text-white text-sm font-bold cursor-pointer"
          >
            {t("help.backHome")}
          </button>
        </div>
      </main>
    </BShell>
  );
};

export default Help;
