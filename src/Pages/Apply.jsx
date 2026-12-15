import React, { useEffect, useRef, useState } from "react";
import { TailSpin } from "react-loader-spinner";
import { useLocation, useNavigate } from "react-router-dom";
import BShell from "../components/BShell";
import { useTranslation } from "../context/LanguageContext";

const CATEGORIES = [
  {
    id: "watches",
    titleKey: "home.watches",
    noteKey: "home.watchesNote",
    items: [
      { src: "/home1.png", alt: "Smart Watch 1" },
      { src: "/home2.png", alt: "Smart Watch 2" },
      { src: "/home3.png", alt: "Smart Watch 3" },
    ],
  },
  {
    id: "bands",
    titleKey: "home.bands",
    items: [
      { src: "/home4.png", alt: "Smart Band 1" },
      { src: "/home5.png", alt: "Smart Band 2" },
      { src: "/home6.png", alt: "Smart Band 3" },
    ],
  },
  {
    id: "rings",
    titleKey: "home.rings",
    items: [
      { src: "/home7.png", alt: "Smart Ring 1" },
      { src: "/home8.png", alt: "Smart Ring 2" },
      { src: "/home9.png", alt: "Smart Ring 3" },
    ],
  },
];

const Apply = ({ loading }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t, dir } = useTranslation();

  const [activeTab, setActiveTab] = useState(
    () => location.state?.activeTab || "home",
  );
  const [loadingItem, setLoadingItem] = useState(null);
  const redirectTimerRef = useRef(null);

  useEffect(() => {
    if (location.state?.activeTab) {
      setActiveTab(location.state.activeTab);
    }
  }, [location.state]);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  const handleOrderClick = (itemSrc) => {
    if (loadingItem) return;
    setLoadingItem(itemSrc);
    redirectTimerRef.current = setTimeout(() => {
      navigate("/info");
    }, 1500);
  };

  return (
    <BShell activeTab={activeTab} onSelectHomeTab={setActiveTab}>
      {loading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs">
          <div className="bg-white border border-gray-200 p-7 rounded-2xl flex flex-col items-center justify-center w-4/5 max-w-xs shadow-xl">
            <TailSpin
              height="48"
              width="48"
              color="#d8141c"
              ariaLabel="loading"
            />
            <p className="text-[#1f2937] mt-4 text-sm font-semibold text-center">
              {t("common.loading")}
            </p>
          </div>
        </div>
      )}

      <main className="w-full max-w-[520px] mx-auto px-4 pt-4 pb-6 flex flex-col gap-2">
        {/* Hero Banner */}
        <section className="w-full rounded-2xl overflow-hidden shadow-xs">
          <img
            src="/banner.jpeg"
            alt={t("home.heroTitleLine1")}
            className="w-full h-auto block object-cover"
          />
        </section>

        {/* Product Categories */}
        <div className="w-full flex flex-col gap-2">
          {CATEGORIES.map((category) => (
            <section key={category.id} aria-label={t(category.titleKey)}>
              <div className="flex items-center justify-start gap-2 mb-2.5 flex-wrap">
                <div className="flex items-center gap-2">
                  <span className="w-[3px] h-5 bg-[#d8141c] rounded-full shrink-0" />
                  <h2 className="text-[#1f2937] text-base sm:text-lg font-extrabold">
                    {t(category.titleKey)}
                  </h2>
                </div>
                {category.noteKey && (
                  <span className="text-[#0faf37] bg-[#14d845]/10 border border-[#d8141c]/20 rounded-full px-2.5 py-0.5 text-[11px] sm:text-xs font-bold">
                    {t(category.noteKey)}
                  </span>
                )}
              </div>

              <div className="w-full rounded-2xl bg-white border border-gray-100 shadow-[0_2px_12px_rgba(0,0,0,0.03)] px-2 py-4">
                <div className="grid grid-cols-3 divide-x rtl:divide-x-reverse divide-gray-100">
                  {category.items.map((item) => (
                    <div
                      key={item.src}
                      className="flex flex-col items-center justify-between px-1.5 sm:px-3 gap-2.5"
                    >
                      <div className="w-full h-24 sm:h-28 flex items-center justify-center">
                        <img
                          src={item.src}
                          alt={item.alt}
                          className="max-h-full max-w-full object-contain"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => handleOrderClick(item.src)}
                        disabled={Boolean(loadingItem)}
                        className="inline-flex items-center justify-center gap-1 text-[#1f2937] hover:text-[#d8141c] disabled:opacity-75 text-xs sm:text-sm font-bold py-0.5 min-h-[24px] cursor-pointer"
                      >
                        {loadingItem === item.src ? (
                          <TailSpin
                            height="18"
                            width="18"
                            color="#d8141c"
                            ariaLabel="loading"
                          />
                        ) : (
                          <>
                            <span>{t("home.orderNow")}</span>
                            <svg
                              viewBox="0 0 20 20"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.2"
                              className={`w-3.5 h-3.5 text-[#d8141c] ${
                                dir === "rtl" ? "" : "rotate-180"
                              }`}
                              aria-hidden="true"
                            >
                              <path
                                d="M12.5 5 7.5 10l5 5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          </>
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          ))}
        </div>
      </main>
    </BShell>
  );
};

export default Apply;
