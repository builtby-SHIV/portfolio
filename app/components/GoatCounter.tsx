"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { GOATCOUNTER_ENDPOINT } from "@/lib/goatcounter";

type GoatCounterGlobal = { count?: (vars: { path: string }) => void };

function countView(path: string) {
  const gc = (window as Window & { goatcounter?: GoatCounterGlobal }).goatcounter;
  gc?.count?.({ path });
}

/**
 * Counts a pageview on first load and on every client-side navigation.
 * Automatic counting on load is switched off in the layout (no_onload),
 * so each view is counted exactly once, here.
 */
export default function GoatCounter() {
  const pathname = usePathname();

  // Client-side navigations (script already loaded). On the very first render
  // the script isn't there yet, so this does nothing and onLoad counts instead.
  useEffect(() => {
    countView(pathname);
  }, [pathname]);

  if (!GOATCOUNTER_ENDPOINT) return null;

  return (
    <Script
      id="goatcounter"
      src="https://gc.zgo.at/count.js"
      data-goatcounter={GOATCOUNTER_ENDPOINT}
      strategy="afterInteractive"
      onLoad={() => countView(window.location.pathname)}
    />
  );
}
