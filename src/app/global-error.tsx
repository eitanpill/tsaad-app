"use client";

import "./globals.css";
import { RouteError } from "@/components/RouteError";

/** שגיאה בשורש האפליקציה (גם בלייאאוט הראשי): מחליפה את כל הדף, ולכן מגדירה html בעברית ומימין לשמאל בעצמה (ז10). */
export default function GlobalError({
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <html lang="he" dir="rtl">
      <body>
        <RouteError reset={reset} />
      </body>
    </html>
  );
}
