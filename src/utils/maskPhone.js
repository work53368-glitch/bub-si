import { countries } from "countries-list";

const ALL_DIAL_CODES = Array.from(
  new Set(
    Object.values(countries).flatMap((info) => {
      const phones = Array.isArray(info.phone) ? info.phone : [info.phone];
      return phones
        .filter((code) => code !== undefined && code !== null)
        .map((code) => `+${String(code).replace(/\D/g, "")}`)
        .filter((code) => code.length > 1);
    }),
  ),
).sort((a, b) => b.length - a.length);

export function formatMaskedPhone(fullPhone, storedDialCode, storedRawPhone) {
  let dialCode = storedDialCode || "";
  let localDigits = storedRawPhone
    ? String(storedRawPhone).replace(/\D/g, "")
    : "";

  if (!localDigits && fullPhone) {
    const cleaned = String(fullPhone).trim();
    const matchedCode = ALL_DIAL_CODES.find((code) =>
      cleaned.startsWith(code),
    );
    if (matchedCode) {
      dialCode = matchedCode;
      localDigits = cleaned.slice(matchedCode.length).replace(/\D/g, "");
    } else {
      localDigits = cleaned.replace(/\D/g, "");
    }
  }

  if (!localDigits) return fullPhone || "";

  const firstTwo = localDigits.slice(0, 2);
  const lastThree = localDigits.length > 2 ? localDigits.slice(-3) : "";
  const maskedCount = Math.max(0, localDigits.length - 5);
  const maskedBody =
    localDigits.length <= 5
      ? `${firstTwo}*${lastThree}`
      : `${firstTwo}${"*".repeat(maskedCount)}${lastThree}`;

  return dialCode ? `${dialCode} ${maskedBody}` : maskedBody;
}
