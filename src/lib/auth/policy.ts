/**
 * מדיניות הסיסמה. בלי "server-only", כדי שגם הטופס בצד הלקוח יציג את אותן דרישות.
 */
export type PasswordPolicy = { minLength: number; requireDigit: boolean; maxLength: number };

export const PASSWORD_POLICY: Readonly<PasswordPolicy> = Object.freeze({
  /** הצעת עיצוב: לפחות 8 תווים וספרה אחת (תואם ל־copy.activate). */
  minLength: 8,
  requireDigit: true,
  /** מגבלה עליונה, כדי שלא יהיה אפשר לאלץ חישוב hash על קלט עצום. */
  maxLength: 128,
});


export type PasswordIssue = "required" | "tooShort" | "noDigit" | "tooLong" | "sameAsUsername" | "common" | "adminTooShort";

/** אורך מינימלי לחשבון מנהל (א10): חשבון כזה רואה את פרטי כל המשתתפים. */
export const ADMIN_MIN_LENGTH = 12;

/**
 * סיסמאות נפוצות שעומדות בכללי האורך והספרה (א10). רשימה קצרה ומכוונת, בלי קובץ חיצוני.
 * בנוסף: תו אחד שחוזר (11111111) ורצף ספרות עולה או יורד (12345678, 87654321) נדחים בכלל.
 */
const COMMON = new Set([
  "password1", "password12", "password123", "passw0rd", "p@ssw0rd", "qwerty123", "qwerty12", "qwerty1234", "1q2w3e4r", "1q2w3e4r5t",
  "q1w2e3r4", "abc12345", "abcd1234", "a1234567", "a12345678", "12341234", "11223344", "12121212", "123123123", "123qweasd",
  "iloveyou1", "admin123", "admin1234", "welcome1", "letmein1", "yoga1234", "yogit123", "yogit1234", "shalom123", "israel123",
  "11112222", "12344321", "1234qwer", "zaq12wsx", "asdf1234", "qwer1234", "aa123456", "q1234567", "1qaz2wsx", "123456789a",
]);

function isSequence(p: string): boolean {
  if (/^(.)\1+$/.test(p)) return true;
  if (!/^\d+$/.test(p)) return false;
  const up = "01234567890123456789", down = "98765432109876543210";
  return up.includes(p) || down.includes(p);
}

/** סיסמה נפוצה או רצף פשוט. */
export function isCommonPassword(password: string): boolean {
  const p = password.trim().toLowerCase();
  return COMMON.has(p) || isSequence(p);
}

/**
 * בדיקת מדיניות הסיסמה. הסדר קובע איזו שגיאה מוצגת ראשונה.
 * אין דרישת "סימן מיוחד" או אותיות גדולות (NIST 800-63B).
 */
export function validatePassword(
  password: string,
  opts: { username?: string; admin?: boolean } = {},
  policy: Readonly<PasswordPolicy> = PASSWORD_POLICY,
): PasswordIssue | null {
  if (!password) return "required";
  if ([...password].length > policy.maxLength) return "tooLong";
  if ([...password].length < policy.minLength) return "tooShort";
  if (policy.requireDigit && !/\d/.test(password)) return "noDigit";
  if (opts.username && password.trim().toLowerCase() === opts.username.trim().toLowerCase()) {
    return "sameAsUsername";
  }
  if (isCommonPassword(password)) return "common";
  if (opts.admin && [...password].length < ADMIN_MIN_LENGTH) return "adminTooShort";
  return null;
}

/** דרישות להצגה חיה ברשימה בטופס (בלי שגיאות חסימה). */
export function passwordRequirements(password: string, policy: Readonly<PasswordPolicy> = PASSWORD_POLICY) {
  return {
    minLength: [...password].length >= policy.minLength,
    digit: !policy.requireDigit || /\d/.test(password),
  };
}
