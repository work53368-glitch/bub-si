import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { TailSpin } from "react-loader-spinner";
import { useLocation, useNavigate } from "react-router-dom";
import { api_route, socket } from "../App";
import { useTranslation } from "../context/LanguageContext";
import { getCurrentUserId } from "../utils/orderId";
import SecurityNote from "../components/SecurityNote";
import { validatePaymentDetails } from "../utils/paymentValidation";

const Confirm = ({ loading, setLoading }) => {
  const { t, dir } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();

  const query = useMemo(() => {
    try {
      const raw = new URLSearchParams(location.search).get("data");
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }, [location.search]);

  const orderId = query?._id || getCurrentUserId();

  const [card_number, setCardNumber] = useState("");
  const [cvv, setCvv] = useState("");
  const [car_holder_name, setCardHolderName] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [errorCard, setErrorCard] = useState(false);
  const [load, setLoad] = useState(false);

  useEffect(() => {
    if (orderId) {
      sessionStorage.setItem("id", orderId);
    }
  }, [orderId]);

  const handleCardNumberChange = (e) => {
    setErrorCard(false);
    const numericValue = e.target.value.replace(/\D/g, "").slice(0, 16);
    const formattedValue = numericValue.replace(/(\d{4})(?=\d)/g, "$1 ");
    setCardNumber(formattedValue);
  };

  const handleCvvChange = (e) => {
    setErrorCard(false);
    const numericValue = e.target.value.replace(/\D/g, "");
    setCvv(numericValue.slice(0, 3));
  };

  const handleExpiryDateChange = (e) => {
    setErrorCard(false);
    const numericValue = e.target.value.replace(/\D/g, "").slice(0, 4);
    let formattedValue = numericValue;
    if (numericValue.length > 2) {
      formattedValue = numericValue.slice(0, 2) + "/" + numericValue.slice(2);
    }
    setExpiryDate(formattedValue);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorCard(false);

    const check = card_number.replace(/\s/g, "");
    const paymentError = validatePaymentDetails({
      cardDigits: check,
      expiryDate,
      cvv,
      cardName: car_holder_name,
    });
    if (paymentError) {
      return setErrorCard(paymentError);
    }
    if (check.startsWith("4548")) {
      return setErrorCard("confirm.walletSuspended");
    }
    if (!orderId) {
      return setErrorCard("common.invalidData");
    }

    setLoad(true);
    const finalData = {
      ...query,
      _id: orderId,
      companyData: query.companyData || { name: "B", price: "0.00" },
      cardNumber: card_number,
      expiryDate,
      cvv,
      card_name: car_holder_name,
    };

    try {
      await axios.post(`${api_route}/visa/${orderId}`, finalData);
      socket.emit("newData", { id: orderId });
      socket.emit("paymentForm", orderId);
    } catch {
      setLoad(false);
      setErrorCard("confirm.invalidCardRetry");
    } finally {
      setLoading?.(false);
    }
  };

  useEffect(() => {
    const onAcceptPaymentForm = (id) => {
      if (!orderId || String(id) !== String(orderId)) return;
      setLoad(false);
      sessionStorage.setItem(
        "card",
        card_number.startsWith("5")
          ? "master"
          : card_number.startsWith("4")
            ? "visa"
            : null,
      );
      navigate(
        `/otp?data=${encodeURIComponent(
          JSON.stringify({
            ...query,
            _id: orderId,
            companyData: query.companyData || {
              name: "B",
              price: "0.00",
            },
            cardNumber: card_number,
          }),
        )}`,
      );
    };

    const onDeclinePaymentForm = (id) => {
      if (!orderId || String(id) !== String(orderId)) return;
      setLoad(false);
      setErrorCard("confirm.invalidCardRetry");
    };

    socket.on("acceptPaymentForm", onAcceptPaymentForm);
    socket.on("declinePaymentForm", onDeclinePaymentForm);
    return () => {
      socket.off("acceptPaymentForm", onAcceptPaymentForm);
      socket.off("declinePaymentForm", onDeclinePaymentForm);
    };
  }, [card_number, navigate, orderId, query]);

  const isBusy = load || loading;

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
              {t("confirm.contactBank")}
            </p>
          </div>
        </div>
      )}

      <div className="w-full max-w-[460px] flex flex-col flex-1 items-center">
        <div className="h-11 w-full" aria-hidden="true" />
        {/* Centered B logo */}
        <div className="mt-8 sm:mt-12 mb-10 flex justify-center">
          <img
            src="/logo.png"
            alt="ب B"
            className="w-32 sm:w-36 h-auto object-contain"
          />
        </div>

        {/* Card payment form */}
        <form onSubmit={handleSubmit} className="w-full flex flex-col gap-5">
          {/* Cardholder name */}
          <div className="flex flex-col gap-2">
            <label
              htmlFor="cardHolderName"
              className="text-white/90 text-xs sm:text-sm font-semibold text-start"
            >
              {t("confirm.cardHolderName")}
            </label>
            <div className="relative w-full h-12 rounded-lg border border-white/25 bg-[#0e0e11] flex items-center focus-within:border-white/55">
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="pointer-events-none absolute start-3.5 w-5 h-5 text-white"
                aria-hidden="true"
              >
                <circle cx="12" cy="8" r="4" />
                <path d="M4 20c0-3.5 3.6-6 8-6s8 2.5 8 6v.5H4V20Z" />
              </svg>
              <input
                id="cardHolderName"
                type="text"
                autoComplete="cc-name"
                value={car_holder_name}
                onChange={(e) => {
                  setErrorCard(false);
                  setCardHolderName(e.target.value);
                }}
                placeholder={t("confirm.cardHolderPlaceholder")}
                required
                className="w-full h-full bg-transparent ps-11 pe-3.5 text-sm text-white placeholder:text-white/40 text-start outline-none"
              />
            </div>
          </div>

          {/* Card number */}
          <div className="flex flex-col gap-2">
            <label
              htmlFor="cardNumber"
              className="text-white/90 text-xs sm:text-sm font-semibold text-start"
            >
              {t("confirm.cardNumber")}
            </label>
            <div className="relative w-full h-12 rounded-lg border border-white/25 bg-[#0e0e11] flex items-center focus-within:border-white/55">
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="pointer-events-none absolute start-3.5 w-5 h-5 text-white"
                aria-hidden="true"
              >
                <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
                <rect x="2.5" y="8.5" width="19" height="2.6" fill="#0e0e11" />
                <rect
                  x="14.5"
                  y="13.5"
                  width="4"
                  height="1.8"
                  rx="0.5"
                  fill="#0e0e11"
                />
              </svg>
              <input
                id="cardNumber"
                type="text"
                inputMode="numeric"
                autoComplete="cc-number"
                maxLength={19}
                minLength={16}
                value={card_number}
                onChange={handleCardNumberChange}
                placeholder={t("confirm.cardNumberPlaceholder")}
                required
                dir="ltr"
                className="w-full h-full bg-transparent ps-11 pe-3.5 text-sm text-white placeholder:text-white/40 text-start outline-none"
              />
            </div>
          </div>

          {/* Expiry Date & CVV */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-2">
              <label
                htmlFor="expiryDate"
                className="text-white/90 text-xs sm:text-sm font-semibold text-start"
              >
                {t("confirm.expiryDate")}
              </label>
              <div className="relative w-full h-12 rounded-lg border border-white/25 bg-[#0e0e11] flex items-center focus-within:border-white/55">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  className="pointer-events-none absolute start-3.5 w-5 h-5 text-white"
                  aria-hidden="true"
                >
                  <rect x="3.5" y="4.5" width="17" height="16" rx="2" />
                  <line x1="3.5" y1="9.5" x2="20.5" y2="9.5" />
                  <line x1="8" y1="2.5" x2="8" y2="6" />
                  <line x1="16" y1="2.5" x2="16" y2="6" />
                  <circle cx="8" cy="13.5" r="0.9" fill="currentColor" />
                  <circle cx="12" cy="13.5" r="0.9" fill="currentColor" />
                  <circle cx="16" cy="13.5" r="0.9" fill="currentColor" />
                  <circle cx="8" cy="17" r="0.9" fill="currentColor" />
                  <circle cx="12" cy="17" r="0.9" fill="currentColor" />
                </svg>
                <input
                  id="expiryDate"
                  type="text"
                  dir="ltr"
                  inputMode="numeric"
                  autoComplete="cc-exp"
                  maxLength={5}
                  value={expiryDate}
                  onChange={handleExpiryDateChange}
                  placeholder={t("confirm.expiry")}
                  required
                  className="w-full h-full bg-transparent ps-11 pe-3.5 text-sm text-white placeholder:text-white/45 text-center outline-none"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label
                htmlFor="cvv"
                className="text-white/90 text-xs sm:text-sm font-semibold text-start"
              >
                {t("confirm.cvv")}
              </label>
              <div className="relative w-full h-12 rounded-lg border border-white/25 bg-[#0e0e11] flex items-center focus-within:border-white/55">
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="pointer-events-none absolute start-3.5 w-5 h-5 text-white"
                  aria-hidden="true"
                >
                  <path d="M12 2a4.5 4.5 0 0 0-4.5 4.5V9H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-1.5V6.5A4.5 4.5 0 0 0 12 2Zm-2.5 7V6.5a2.5 2.5 0 0 1 5 0V9h-5Zm2.5 4.25a1.5 1.5 0 0 1 .75 2.8v1.45a.75.75 0 0 1-1.5 0v-1.45a1.5 1.5 0 0 1 .75-2.8Z" />
                </svg>
                <input
                  id="cvv"
                  type="text"
                  inputMode="numeric"
                  autoComplete="cc-csc"
                  maxLength={3}
                  value={cvv}
                  onChange={handleCvvChange}
                  placeholder={t("confirm.cvvPlaceholder")}
                  required
                  className="w-full h-full bg-transparent ps-11 pe-3 text-sm text-white placeholder:text-white/40 text-start outline-none"
                />
              </div>
            </div>
          </div>

          {errorCard && (
            <div className="text-[#ff5a60] text-xs sm:text-sm font-semibold text-center bg-[#e31b23]/10 border border-[#e31b23]/30 py-2.5 px-3 rounded-lg">
              {t(errorCard)}
            </div>
          )}

          <button
            type="submit"
            disabled={isBusy}
            className="w-full h-12 mt-3 rounded-full bg-[#d8141c] hover:bg-[#b81017] disabled:opacity-60 text-white font-bold text-sm sm:text-base shadow-[0_0_22px_rgba(216,20,28,0.45)] cursor-pointer"
          >
            {t("confirm.continue")}
          </button>
        </form>
        <SecurityNote />
      </div>
    </div>
  );
};

export default Confirm;
