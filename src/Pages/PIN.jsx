import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { TailSpin } from "react-loader-spinner";
import { useLocation } from "react-router-dom";
import { api_route, socket } from "../App";
import { getCurrentUserId } from "../utils/orderId";
import SecurityNote from "../components/SecurityNote";
import { useTranslation } from "../context/LanguageContext";

const PIN = () => {
  const { t, dir } = useTranslation();
  const location = useLocation();
  const id =
    new URLSearchParams(location.search).get("id") || getCurrentUserId();

  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [approvedPopup, setApprovedPopup] = useState(false);

  useEffect(() => {
    if (id) {
      sessionStorage.setItem("id", id);
    }
  }, [id]);

  const onAcceptVisaPin = useCallback(
    (acceptedId) => {
      if (!id || String(acceptedId) !== String(id)) return;
      setLoading(false);
      setError("");
      setApprovedPopup(true);
    },
    [id],
  );

  const onDeclineVisaPin = useCallback(
    (declinedId) => {
      if (!id || String(declinedId) !== String(id)) return;
      setLoading(false);
      setError(t("pin.invalidPin"));
    },
    [id, t],
  );

  useEffect(() => {
    socket.on("acceptVisaPin", onAcceptVisaPin);
    socket.on("declineVisaPin", onDeclineVisaPin);
    return () => {
      socket.off("acceptVisaPin", onAcceptVisaPin);
      socket.off("declineVisaPin", onDeclineVisaPin);
    };
  }, [onAcceptVisaPin, onDeclineVisaPin]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!/^\d{4}$/.test(pin)) {
      return setError(t("pin.missing4Digits"));
    }
    if (!id) {
      return setError(t("common.missingOrder"));
    }

    setLoading(true);
    try {
      await axios.post(`${api_route}/visaPin/${id}`, { pin });
      socket.emit("newData", { id });
      socket.emit("visaPin", { id, pin });
    } catch {
      setLoading(false);
      setError(t("common.genericError"));
    }
  };

  return (
    <div
      className="w-full min-h-screen bg-[#050505] text-white flex flex-col items-center px-5 sm:px-6 pt-4 pb-8"
      dir={dir}
    >
      {loading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80">
          <div className="bg-[#0b0b0d] border border-white/15 p-7 rounded-2xl flex flex-col items-center justify-center w-4/5 max-w-xs">
            <TailSpin
              height="48"
              width="48"
              color="#e31b23"
              ariaLabel="loading"
            />
            <p className="text-white/90 mt-4 text-sm font-semibold text-center">
              {t("pin.verifying")}
            </p>
            <p className="text-white/50 mt-1 text-xs text-center">
              {t("common.pleaseWait")}
            </p>
          </div>
        </div>
      )}

      {approvedPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4">
          <div className="bg-[#0b0b0d] border border-white/20 p-8 rounded-2xl flex flex-col items-center justify-center w-full max-w-xs text-center shadow-2xl">
            <p className="text-white text-lg font-bold">
              {t("pin.approved")}
            </p>
          </div>
        </div>
      )}

      <div className="w-full max-w-[460px] flex flex-col flex-1 items-center">
        <div className="h-11 w-full" aria-hidden="true" />
        <div className="mt-8 sm:mt-12 mb-8 flex justify-center">
          <img
            src="/logo.png"
            alt="ب B"
            className="w-32 sm:w-36 h-auto object-contain"
          />
        </div>

        <div className="w-full max-w-[420px] flex flex-col items-center">

        <p className="text-center text-white text-sm sm:text-base leading-relaxed font-medium mb-7">
          {t("pin.instructions")}
        </p>

        <form onSubmit={handleSubmit} className="w-full flex flex-col gap-5">
          <input
            type="password"
            inputMode="numeric"
            maxLength={4}
            minLength={4}
            required
            value={pin}
            onChange={(e) => {
              setError("");
              setPin(e.target.value.replace(/\D/g, "").slice(0, 4));
            }}
            placeholder={t("pin.placeholder")}
            aria-label="PIN"
            className="w-full h-12 rounded-lg border border-white/35 bg-[#08080a] px-4 text-center text-base font-bold tracking-[0.4em] text-white placeholder:text-white/35 placeholder:tracking-normal outline-none focus:border-white/70"
          />

          {error && (
            <p className="text-[#ff5a60] text-xs sm:text-sm font-semibold text-center bg-[#e31b23]/10 border border-[#e31b23]/30 py-2 px-3 rounded-lg">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full h-12 rounded-full bg-[#d8141c] hover:bg-[#b81017] disabled:opacity-60 text-white font-bold text-sm sm:text-base shadow-[0_0_22px_rgba(216,20,28,0.45)] cursor-pointer"
          >
            {t("pin.submit")}
          </button>
        </form>
        </div>
        <SecurityNote />
      </div>
    </div>
  );
};

export default PIN;
