/** Nomor HP Indonesia: diawali 08, 628, atau +628, total 10–13 digit (versi 08). Spasi dan tanda hubung boleh. */
export const PHONE_PATTERN = "(\\+?62|0)[ \\-]*8([ \\-]*[0-9]){8,11}";
export const PHONE_ERROR = "Nomor HP tidak valid. Contoh: 0812 3456 7890 atau +62 812 3456 7890.";

const phoneRegex = new RegExp(`^${PHONE_PATTERN}$`);

export function isPhoneNumber(value: string): boolean {
  return phoneRegex.test(value);
}

/** Untuk input: huruf dan simbol lain langsung dibuang saat diketik atau ditempel. */
export function cleanPhoneInput(value: string): string {
  return value.replace(/[^\d+ -]/g, "");
}

export const phoneInputProps = {
  type: "tel",
  inputMode: "tel",
  pattern: ` *${PHONE_PATTERN} *`,
  title: PHONE_ERROR,
  maxLength: 30,
} as const;
