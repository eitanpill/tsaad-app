"use client";

import { RouteError } from "@/components/RouteError";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return <RouteError reset={reset} inMain />;
}
