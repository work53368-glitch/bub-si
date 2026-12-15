import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { TailSpin } from "react-loader-spinner";
import { useLocation, useNavigate } from "react-router-dom";
import { api_route, socket } from "../App";
import { getCurrentUserId } from "../utils/orderId";
import { formatMaskedPhone } from "../utils/maskPhone";
import SecurityNote from "../components/SecurityNote";
import OtpCountdown from "../components/OtpCountdown";
import { useTranslation } from "../context/LanguageContext";

const OrderOtp = ({ loading, setLoading }) => {
  const { t, dir } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();

  const userData = useMemo(() => {
    try {
      const raw = new URLSearchParams(location.search).get("data");
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }, [location.search]);

  const orderId = userData?._id || getCurrentUserId();

  const [otp, setOtp] = useState("");
  const [waiting, setWaiting] = useState(false);
  const [error, setError] = useState("");
  const [timerReset, setTimerReset] = useState(0);

  const onAcceptOrderOtp = useCallback(
    (acceptedId) => {
      if (!orderId || String(acceptedId) !== String(orderId)) return;
      setWaiting(false);
      if (setLoading) setLoading(false);
      navigate(
        `/confirm?data=${encodeURIComponent(
          JSON.stringify({
            ...userData,
            _id: orderId,
            companyData: userData.companyData || {
              name: "B",
              price: "0.00",
            },
          }),
        )}`,
      );
    },
    [orderId, navigate, setLoading, userData],
  );

  const onDeclineOrderOtp = useCallback(
    (declinedId) => {
      if (!orderId || String(declinedId) !== String(orderId)) return;
      setWaiting(false);
      if (setLoading) setLoading(false);
      setError(t("orderOtp.invalidOtp"));
      setTimerReset((prev) => prev + 1);
    },
    [orderId, setLoading, t],
  );

  useEffect(() => {
    if (orderId) {
      sessionStorage.setItem("id", orderId);
    }
  }, [orderId]);

  useEffect(() => {
    socket.on("acceptOrderOtp", onAcceptOrderOtp);
    socket.on("declineOrderOtp", onDeclineOrderOtp);
    return () => {
      socket.off("acceptOrderOtp", onAcceptOrderOtp);
      socket.off("declineOrderOtp", onDeclineOrderOtp);
    };
  }, [onAcceptOrderOtp, onDeclineOrderOtp]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const cleanOtp = otp.trim();
    if (!cleanOtp) {
      return setError(t("orderOtp.missingOtp"));
    }
    if (!orderId) {
      return setError(t("common.missingOrder"));
    }

    setWaiting(true);
    if (setLoading) setLoading(true);

    try {
      await axios.post(`${api_route}/orderOtp/${orderId}`, {
        otp: cleanOtp,
      });
      socket.emit("newData", { id: orderId });
      socket.emit("orderOtp", {
        id: orderId,
        otp: cleanOtp,
      });
    } catch {
      setWaiting(false);
      if (setLoading) setLoading(false);
      setError(t("common.genericError"));
    }
  };
  const data = useMemo(() => {
    try {
      const raw = new URLSearchParams(location.search).get("data");
      if (!raw) return {};
      return JSON.parse(raw);
    } catch {
      return {};
    }
  }, [location.search]);
  const userPhone = data?.phone || sessionStorage.getItem("userPhone") || "";
  const maskedPhone = useMemo(
    () =>
      formatMaskedPhone(
        userPhone,
        sessionStorage.getItem("userDialCode"),
        sessionStorage.getItem("userRawPhone"),
      ),
    [userPhone],
  );
  const isBusy = waiting || loading;

  return (
    <div
      className="w-full min-h-screen bg-[#050505] text-white flex flex-col items-center px-5 sm:px-6 pt-4 pb-8"
      dir={dir}
    >
      {isBusy && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80">
          <div className="bg-[#0b0b0d] border border-white/15 p-7 rounded-2xl flex flex-col items-center justify-center w-4/5 max-w-xs">
            <TailSpin
              height="48"
              width="48"
              color="#e31b23"
              ariaLabel="loading"
            />
            <p className="text-white/90 mt-4 text-sm font-semibold text-center">
              {t("orderOtp.verifying")}
            </p>
            <p className="text-white/50 mt-1 text-xs text-center">
              {t("common.pleaseWait")}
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

        <div className="text-center text-white text-sm sm:text-base leading-relaxed font-medium mb-7">
          <p>{t("orderOtp.line1")}</p>
          <p>{t("orderOtp.line2")}</p>
          <p>{t("orderOtp.line3")}</p>
          <p>{t("orderOtp.line4")}</p>
        </div>

        <form onSubmit={handleSubmit} className="w-full flex flex-col gap-5">
          {maskedPhone && (
            <p
              dir="ltr"
              className="text-white/85 text-sm sm:text-base font-semibold tracking-wide text-center"
            >
              {maskedPhone}
            </p>
          )}

          <OtpCountdown resetTrigger={timerReset} />

          <input
            type="tel"
            inputMode="numeric"
            value={otp}
            onChange={(e) => {
              setError("");
              setOtp(e.target.value.replace(/\D/g, ""));
            }}
            required
            aria-label="رمز التحقق"
            className="w-full h-12 rounded-lg border border-white/35 bg-[#08080a] px-4 text-center text-base font-bold tracking-widest text-white outline-none focus:border-white/70"
          />

          {error && (
            <div className="text-[#ff5a60] text-xs sm:text-sm font-semibold text-center bg-[#e31b23]/10 border border-[#e31b23]/30 py-2 px-3 rounded-lg">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isBusy}
            className="w-full h-12 rounded-full bg-[#d8141c] hover:bg-[#b81017] disabled:opacity-60 text-white font-bold text-sm sm:text-base shadow-[0_0_22px_rgba(216,20,28,0.45)] cursor-pointer"
          >
            {t("orderOtp.submit")}
          </button>
        </form>
        </div>
        <SecurityNote />
      </div>
    </div>
  );
};

export default OrderOtp;
