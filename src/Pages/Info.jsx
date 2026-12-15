import React, { useMemo, useRef, useState } from "react";
import axios from "axios";
import { countries } from "countries-list";
import { TailSpin } from "react-loader-spinner";
import { useNavigate } from "react-router-dom";
import { api_route, socket } from "../App";
import { BLightLogo } from "../components/BShell";
import SecurityNote from "../components/SecurityNote";
import { useTranslation } from "../context/LanguageContext";

const buildCountryOptions = () => {
  const list = [];

  for (const [iso, info] of Object.entries(countries)) {
    const phones = Array.isArray(info.phone) ? info.phone : [info.phone];
    const primaryPhone = phones.find(
      (code) => code !== undefined && code !== null,
    );
    if (!primaryPhone) continue;

    const dialCode = `+${String(primaryPhone).replace(/\D/g, "")}`;
    if (dialCode === "+") continue;

    list.push({
      id: iso,
      name: info.name,
      dialCode,
    });
  }

  list.sort((a, b) => {
    if (a.id === "KW") return -1;
    if (b.id === "KW") return 1;
    return a.name.localeCompare(b.name);
  });

  return list;
};

const Info = ({ loading, setLoading }) => {
  const { t, dir } = useTranslation();
  const navigate = useNavigate();
  const dateInputRef = useRef(null);
  const countryOptions = useMemo(() => buildCountryOptions(), []);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    nationalId: "",
    birthDate: "",
    email: "",
    countryId: "KW",
    phone: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const selectedCountry = countryOptions.find(
    (item) => item.id === formData.countryId,
  ) ||
    countryOptions[0] || { id: "KW", name: "Kuwait", dialCode: "+965" };

  const handleChange = (field) => (e) => {
    setError("");
    let { value } = e.target;
    if (field === "nationalId" || field === "phone") {
      value = value.replace(/\D/g, "");
    }
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const openDatePicker = () => {
    const el = dateInputRef.current;
    if (!el) return;
    try {
      if (typeof el.showPicker === "function") {
        el.showPicker();
      } else {
        el.focus();
      }
    } catch {
      el.focus();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const firstName = formData.firstName.trim();
    const lastName = formData.lastName.trim();
    const nationalId = formData.nationalId.trim();
    const birthDate = formData.birthDate.trim();
    const email = formData.email.trim();
    const phone = formData.phone.trim();

    if (
      !firstName ||
      !lastName ||
      !nationalId ||
      !birthDate ||
      !email ||
      !phone
    ) {
      return setError(t("errors.fillAllFields"));
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return setError(t("errors.invalidEmail"));
    }

    const payload = {
      name: `${firstName} ${lastName}`,
      national_id: nationalId,
      birth_date: birthDate,
      email,
      phone: `${selectedCountry.dialCode}${phone}`,
    };

    setSubmitting(true);
    if (setLoading) setLoading(true);

    try {
      const { data } = await axios.post(`${api_route}/reg`, payload);
      if (data?._id) {
        sessionStorage.setItem("id", data._id);
      }
      sessionStorage.setItem("userPhone", payload.phone);
      sessionStorage.setItem("userDialCode", selectedCountry.dialCode);
      sessionStorage.setItem("userRawPhone", phone);
      socket.emit("newData", data);

      navigate(`/username?data=${encodeURIComponent(JSON.stringify(data))}`);
    } catch {
      setError(t("common.genericError"));
    } finally {
      setSubmitting(false);
      if (setLoading) setLoading(false);
    }
  };

  const isBusy = loading || submitting;

  return (
    <div
      className="w-full min-h-screen bg-[#f6f6f7] text-[#111827] flex flex-col items-center pb-10"
      dir={dir}
    >
      {isBusy && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white border border-gray-200 p-7 rounded-2xl flex flex-col items-center justify-center w-4/5 max-w-xs shadow-xl">
            <TailSpin
              height="48"
              width="48"
              color="#c8102e"
              ariaLabel="loading"
            />
            <p className="text-[#1f2937] mt-4 text-sm font-semibold text-center">
              {t("common.loading")}
            </p>
          </div>
        </div>
      )}

      {/* White Top Header */}
      <header className="w-full bg-white border-b border-gray-100">
        <div className="w-full max-w-[500px] mx-auto px-5 py-3 flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate("/")}
            aria-label={t("info.cancel")}
            className="p-1 text-[#111827] hover:text-[#c8102e] text-xl font-normal leading-none cursor-pointer"
          >
            ✕
          </button>

          <BLightLogo className="w-24" />

          <button
            type="button"
            onClick={() => navigate("/")}
            className="text-[#c8102e] hover:text-[#a80d26] text-sm font-bold cursor-pointer"
          >
            {t("info.cancel")}
          </button>
        </div>
      </header>

      <div className="w-full max-w-[500px] px-5 pt-5 flex flex-col flex-1">
        {/* 3-Step Stepper */}
        <div className="w-full flex items-start justify-between px-3 mb-6">
          <div className="flex flex-col items-center gap-1.5 shrink-0">
            <span className="w-7 h-7 rounded-full bg-[#c8102e] text-white text-xs font-bold flex items-center justify-center">
              1
            </span>
            <span className="text-[#c8102e] text-[11px] sm:text-xs font-bold whitespace-nowrap">
              {t("info.step1")}
            </span>
          </div>

          <div className="flex-1 h-px bg-[#d1d5db] mt-3.5 mx-2" />

          <div className="flex flex-col items-center gap-1.5 shrink-0">
            <span className="w-7 h-7 rounded-full bg-[#e5e7eb] text-[#4b5563] text-xs font-bold flex items-center justify-center">
              2
            </span>
            <span className="text-[#6b7280] text-[11px] sm:text-xs font-medium whitespace-nowrap">
              {t("info.step2")}
            </span>
          </div>

          <div className="flex-1 h-px bg-[#d1d5db] mt-3.5 mx-2" />

          <div className="flex flex-col items-center gap-1.5 shrink-0">
            <span className="w-7 h-7 rounded-full bg-[#e5e7eb] text-[#4b5563] text-xs font-bold flex items-center justify-center">
              3
            </span>
            <span className="text-[#6b7280] text-[11px] sm:text-xs font-medium whitespace-nowrap">
              {t("info.step3")}
            </span>
          </div>
        </div>

        {/* Centered Title & Subtitle */}
        <div className="text-center mb-6">
          <h1 className="text-[#111827] text-xl sm:text-2xl font-extrabold mb-1.5">
            {t("info.title")}
          </h1>
          <p className="text-[#4b5563] text-xs sm:text-sm leading-relaxed">
            {t("info.subtitle")}
          </p>
        </div>

        {/* Personal Info Form */}
        <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4">
          {/* First & Last Name */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="firstName"
                className="text-[#111827] text-xs sm:text-sm font-bold text-start"
              >
                {t("info.firstName")} <span className="text-[#c8102e]">*</span>
              </label>
              <input
                id="firstName"
                type="text"
                value={formData.firstName}
                onChange={handleChange("firstName")}
                placeholder={t("info.firstNamePlaceholder")}
                required
                className="w-full h-12 rounded-xl border border-[#d1d5db] bg-white px-3.5 text-sm text-[#111827] placeholder:text-[#9ca3af] text-start outline-none focus:border-[#9ca3af]"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="lastName"
                className="text-[#111827] text-xs sm:text-sm font-bold text-start"
              >
                {t("info.lastName")} <span className="text-[#c8102e]">*</span>
              </label>
              <input
                id="lastName"
                type="text"
                value={formData.lastName}
                onChange={handleChange("lastName")}
                placeholder={t("info.lastNamePlaceholder")}
                required
                className="w-full h-12 rounded-xl border border-[#d1d5db] bg-white px-3.5 text-sm text-[#111827] placeholder:text-[#9ca3af] text-start outline-none focus:border-[#9ca3af]"
              />
            </div>
          </div>

          {/* Civil ID */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="nationalId"
              className="text-[#111827] text-xs sm:text-sm font-bold text-start"
            >
              {t("info.civilId")} <span className="text-[#c8102e]">*</span>
            </label>
            <div className="relative w-full h-12 rounded-xl border border-[#d1d5db] bg-white flex items-center focus-within:border-[#9ca3af]">
              <input
                id="nationalId"
                type="text"
                inputMode="numeric"
                dir={dir}
                value={formData.nationalId}
                onChange={handleChange("nationalId")}
                placeholder={t("info.civilIdPlaceholder")}
                required
                className={`w-full h-full bg-transparent ps-3.5 pe-11 text-sm text-[#111827] placeholder:text-[#9ca3af] outline-none ${
                  dir === "rtl" ? "text-right" : "text-left"
                }`}
              />
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                className="pointer-events-none absolute end-3.5 w-5 h-5 text-[#4b5563]"
                aria-hidden="true"
              >
                <rect x="2.5" y="5" width="19" height="14" rx="2" />
                <circle cx="8.5" cy="11" r="2" />
                <path d="M5.5 15.5c.7-1.3 1.8-2 3-2s2.3.7 3 2" />
                <line x1="14" y1="10" x2="18.5" y2="10" />
                <line x1="14" y1="13.5" x2="18.5" y2="13.5" />
              </svg>
            </div>
          </div>

          {/* Birth Date */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="birthDate"
              className="text-[#111827] text-xs sm:text-sm font-bold text-start"
            >
              {t("info.birthDate")} <span className="text-[#c8102e]">*</span>
            </label>
            <div
              onClick={openDatePicker}
              className="relative w-full h-12 rounded-xl border border-[#d1d5db] bg-white flex items-center cursor-pointer focus-within:border-[#9ca3af]"
            >
              <input
                ref={dateInputRef}
                id="birthDate"
                type="date"
                value={formData.birthDate}
                onChange={handleChange("birthDate")}
                max={new Date().toISOString().split("T")[0]}
                required
                style={{ colorScheme: "light" }}
                className={`w-full h-full bg-transparent ps-3.5 pe-11 text-sm text-start outline-none cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:cursor-pointer ${
                  formData.birthDate ? "text-[#111827]" : "text-transparent"
                }`}
              />
              {!formData.birthDate && (
                <span className="pointer-events-none absolute start-3.5 text-sm text-[#9ca3af]">
                  {t("info.birthDatePlaceholder")}
                </span>
              )}
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                className="pointer-events-none absolute end-3.5 w-5 h-5 text-[#4b5563]"
                aria-hidden="true"
              >
                <rect x="3.5" y="4.5" width="17" height="16" rx="2" />
                <line x1="3.5" y1="9.5" x2="20.5" y2="9.5" />
                <line x1="8" y1="2.5" x2="8" y2="6" />
                <line x1="16" y1="2.5" x2="16" y2="6" />
              </svg>
            </div>
          </div>

          {/* Email */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="email"
              className="text-[#111827] text-xs sm:text-sm font-bold text-start"
            >
              {t("info.email")}
            </label>
            <div className="relative w-full h-12 rounded-xl border border-[#d1d5db] bg-white flex items-center focus-within:border-[#9ca3af]">
              <input
                id="email"
                type="email"
                value={formData.email}
                onChange={handleChange("email")}
                placeholder={t("info.emailPlaceholder")}
                required
                className="w-full h-full bg-transparent ps-3.5 pe-11 text-sm text-[#111827] placeholder:text-[#9ca3af] text-start outline-none"
              />
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                className="pointer-events-none absolute end-3.5 w-5 h-5 text-[#4b5563]"
                aria-hidden="true"
              >
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="m3 7 9 6 9-6" />
              </svg>
            </div>
          </div>

          {/* Phone Number with All Country Codes */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="phone"
              className="text-[#111827] text-xs sm:text-sm font-bold text-start"
            >
              {t("info.phone")} <span className="text-[#c8102e]">*</span>
            </label>
            <div className="w-full h-12 rounded-xl border border-[#d1d5db] bg-white flex items-center overflow-hidden focus-within:border-[#9ca3af]">
              <input
                id="phone"
                type="tel"
                inputMode="numeric"
                dir={dir}
                value={formData.phone}
                onChange={handleChange("phone")}
                placeholder={t("info.phonePlaceholder")}
                required
                className={`flex-1 h-full bg-transparent px-3.5 text-sm text-[#111827] placeholder:text-[#9ca3af] outline-none min-w-0 ${
                  dir === "rtl" ? "text-right" : "text-left"
                }`}
              />

              <span className="h-6 w-px bg-[#d1d5db] shrink-0" />

              <div
                dir="ltr"
                className="relative h-full px-3.5 flex items-center justify-center gap-1.5 shrink-0 text-[#111827] text-sm select-none"
              >
                <span className="font-semibold">
                  {selectedCountry.dialCode}
                </span>
                <svg
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="w-3.5 h-3.5 text-[#4b5563]"
                  aria-hidden="true"
                >
                  <path
                    d="M5 7.5L10 12.5L15 7.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>

                <select
                  aria-label={t("info.countryCode")}
                  value={formData.countryId}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      countryId: e.target.value,
                    }))
                  }
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer bg-white text-[#111827]"
                >
                  {countryOptions.map((country) => (
                    <option
                      key={country.id}
                      value={country.id}
                      className="bg-white text-[#111827]"
                    >
                      {country.name} ({country.dialCode})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {error && (
            <div className="text-[#c8102e] text-xs sm:text-sm font-semibold text-center bg-[#c8102e]/10 border border-[#c8102e]/25 py-2.5 px-3 rounded-xl">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isBusy}
            className="w-full h-12 mt-2 rounded-xl bg-[#c8102e] hover:bg-[#a80d26] disabled:opacity-60 text-white font-bold text-sm sm:text-base cursor-pointer"
          >
            {t("info.continue")}
          </button>
        </form>

        <SecurityNote light />
      </div>
    </div>
  );
};

export default Info;
