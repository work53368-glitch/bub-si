import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "../context/LanguageContext";

export const BLightLogo = ({ className = "w-24 sm:w-28" }) => {
  const { t } = useTranslation();

  return (
    <div className={`flex flex-col items-center justify-center select-none ${className}`}>
      <svg
        viewBox="0 0 110 38"
        className="w-16 sm:w-20 h-auto mb-0.5"
        aria-hidden="true"
      >
        <path
          d="M14 31 C28 7, 64 3, 92 25 C70 13, 42 14, 22 31 Z"
          fill="#d8141c"
        />
        <path
          d="M27 31 C43 11, 74 9, 96 30 C79 20, 54 19, 35 31 Z"
          fill="#b80f16"
        />
      </svg>
      <span
        dir="rtl"
        className="text-[#1f2937] text-[15px] sm:text-base font-extrabold leading-none tracking-[0.04em]"
      >
        {t("common.brandAr")}
      </span>
      <span
        dir="ltr"
        className="text-[#1f2937] text-[15px] sm:text-base font-bold leading-tight tracking-[-0.02em]"
      >
        {t("common.brandEn")}
      </span>
    </div>
  );
};

const NavIcon = ({ type, active }) => {
  const stroke = active ? "#d8141c" : "#4b5563";

  if (type === "home") {
    return (
      <svg viewBox="0 0 24 24" className="w-6 h-6" aria-hidden="true">
        {active ? (
          <path
            d="M12 3.2 3.5 10.1V20a1 1 0 0 0 1 1h5.2v-5.5h4.6V21h5.2a1 1 0 0 0 1-1v-9.9L12 3.2Z"
            fill="#d8141c"
          />
        ) : (
          <path
            d="M4.5 10.2 12 4l7.5 6.2V20a1 1 0 0 1-1 1h-4.5v-5.5h-4V21H5.5a1 1 0 0 1-1-1v-9.8Z"
            fill="none"
            stroke={stroke}
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
        )}
      </svg>
    );
  }

  if (type === "cards") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke={stroke}
        strokeWidth="1.7"
        className="w-6 h-6"
        aria-hidden="true"
      >
        <rect x="3" y="5.5" width="18" height="13" rx="2.5" />
        <line x1="3" y1="9.5" x2="21" y2="9.5" />
        <path d="M6.5 14h4" strokeLinecap="round" />
      </svg>
    );
  }

  if (type === "more") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke={stroke}
        strokeWidth="1.7"
        className="w-6 h-6"
        aria-hidden="true"
      >
        <rect x="4" y="4" width="6.5" height="6.5" rx="1.4" />
        <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.4" />
        <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.4" />
        <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.4" />
      </svg>
    );
  }

  if (type === "help") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke={stroke}
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-6 h-6"
        aria-hidden="true"
      >
        <path d="M4.5 12.5a7.5 7.5 0 0 1 15 0" />
        <rect x="3.5" y="12" width="3" height="5" rx="1.2" />
        <rect x="17.5" y="12" width="3" height="5" rx="1.2" />
        <path d="M18.5 17v1a2.5 2.5 0 0 1-2.5 2.5h-3" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke={stroke}
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="w-6 h-6"
      aria-hidden="true"
    >
      <circle cx="12" cy="8.5" r="3.5" />
      <path d="M5 19.5c1.5-3 4.1-4.5 7-4.5s5.5 1.5 7 4.5" />
    </svg>
  );
};

const BShell = ({ activeTab = "home", onSelectHomeTab, children }) => {
  const navigate = useNavigate();
  const { t, dir, toggleLanguage } = useTranslation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleHomeNav = (tabId) => {
    setSidebarOpen(false);
    if (onSelectHomeTab) {
      onSelectHomeTab(tabId);
    } else {
      navigate("/", { state: { activeTab: tabId } });
    }
  };

  const bottomItems = [
    {
      id: "more",
      label: t("home.navMore"),
      onClick: () => handleHomeNav("more"),
    },
    {
      id: "cards",
      label: t("home.navCards"),
      onClick: () => {
        setSidebarOpen(false);
        navigate("/info");
      },
    },
    {
      id: "home",
      label: t("home.navHome"),
      onClick: () => handleHomeNav("home"),
    },
    {
      id: "help",
      label: t("home.navHelp"),
      onClick: () => {
        setSidebarOpen(false);
        navigate("/help");
      },
    },
    {
      id: "account",
      label: t("home.navAccount"),
      onClick: () => {
        setSidebarOpen(false);
        navigate("/username");
      },
    },
  ];

  return (
    <div
      className="w-full min-h-screen bg-[#f5f6f8] text-[#18181b] flex flex-col pb-24 relative"
      dir={dir}
    >
      {/* Top Header */}
      <header className="w-full bg-white px-4 py-3 flex items-center justify-between border-b border-gray-100 sticky top-0 z-30">
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          aria-label={t("home.sidebarTitle")}
          className="p-1.5 text-[#1f2937] hover:text-[#d8141c] cursor-pointer"
        >
          <svg
            viewBox="0 0 24 24"
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          >
            <line x1="4" y1="6.5" x2="20" y2="6.5" />
            <line x1="4" y1="12" x2="20" y2="12" />
            <line x1="4" y1="17.5" x2="20" y2="17.5" />
          </svg>
        </button>

        <div
          onClick={() => handleHomeNav("home")}
          className="cursor-pointer"
        >
          <BLightLogo />
        </div>

        <button
          type="button"
          aria-label={t("home.notifications")}
          className="p-1.5 text-[#1f2937] cursor-default"
        >
          <svg
            viewBox="0 0 24 24"
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M18 8a6 6 0 1 0-12 0c0 7-3 8.5-3 8.5h18S18 15 18 8Z" />
            <path d="M13.7 20a2 2 0 0 1-3.4 0" />
          </svg>
        </button>
      </header>

      {/* Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/45"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[82vw] h-full bg-white shadow-2xl flex flex-col justify-between p-5">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-gray-100">
                <BLightLogo className="w-20" />
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  aria-label={t("home.closeMenu")}
                  className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 text-lg font-bold cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <nav className="mt-5 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={toggleLanguage}
                  className="w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-bold text-[#1f2937] hover:bg-gray-100 cursor-pointer"
                >
                  <span>{t("home.sidebarLanguage")}</span>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#d8141c]/10 text-[#d8141c]">
                    {t("home.languageToggleLabel")}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleHomeNav("home")}
                  className="w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-bold text-[#1f2937] hover:bg-gray-100 cursor-pointer"
                >
                  <span>{t("home.navHome")}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSidebarOpen(false);
                    navigate("/username");
                  }}
                  className="w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-bold text-[#1f2937] hover:bg-gray-100 cursor-pointer"
                >
                  <span>{t("home.navAccount")}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSidebarOpen(false);
                    navigate("/help");
                  }}
                  className="w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-bold text-[#1f2937] hover:bg-gray-100 cursor-pointer"
                >
                  <span>{t("home.navHelp")}</span>
                </button>
              </nav>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 w-full">{children}</div>

      {/* Fixed Bottom Navigation */}
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full md:w-2/3 z-30 bg-white border-t border-gray-200 px-1 pt-2 pb-2.5 shadow-[0_-4px_16px_rgba(0,0,0,0.04)]">
        <div className="grid grid-cols-5 items-center">
          {bottomItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={item.onClick}
                className={`flex flex-col items-center justify-center gap-1 py-0.5 cursor-pointer ${
                  isActive ? "text-[#d8141c]" : "text-[#4b5563]"
                }`}
              >
                <NavIcon type={item.id} active={isActive} />
                <span
                  className={`text-[11px] sm:text-xs leading-tight whitespace-nowrap ${
                    isActive ? "font-bold text-[#d8141c]" : "font-medium"
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};

export default BShell;
