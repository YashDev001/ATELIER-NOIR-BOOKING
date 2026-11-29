export const REGEX = {
  NAME: /^[a-zA-Z\s.'-]{2,60}$/,
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
  PHONE: /^(\+?\d{1,3}[\s-]?)?\d{10,13}$/,
  PIN_CODE: /^\d{6}$/,
  GSTIN: /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/,
  OTP: /^\d{6}$/,
  PASSWORD: /^.{6,100}$/,
  COUPON: /^[A-Z0-9_-]{3,20}$/,
  CITY_STATE: /^[a-zA-Z\s.'-]{2,50}$/,
  ADDRESS_LINE: /^[a-zA-Z0-9\s,.'#/-]{4,160}$/,
  URL: /^(https?:\/\/[^\s]+|\/[^\s]*)$/i,
};

export function validateField(value, pattern, message) {
  const str = String(value ?? "").trim();
  if (!pattern.test(str)) return message;
  return "";
}
