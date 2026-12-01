import type { FormEvent } from "react";

/**
 * בזמן שליחה כפתור השליחה מסומן aria-disabled ולא disabled (ז15): כפתור שנעשה disabled מאבד את הפוקוס (הוא עובר ל־body)
 * וקורא המסך מאבד את המקום. השליחה הכפולה נחסמת כאן, ב־onSubmit של הטופס.
 */
export const blockWhile = (blocked: boolean) => (e: FormEvent) => {
  if (blocked) e.preventDefault();
};
