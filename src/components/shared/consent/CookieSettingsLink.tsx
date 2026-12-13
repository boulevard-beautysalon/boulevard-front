"use client";

import { useT } from "@/i18n/LangProvider";
import { openCookieSettings } from "./consentStore";

/** Footer link that reopens the cookie banner, so consent can be changed or withdrawn at any time. */
export default function CookieSettingsLink({ className }: { className?: string }) {
  const { t } = useT();
  return (
    <button type="button" onClick={openCookieSettings} className={`cursor-pointer ${className ?? ""}`}>
      {t.consent.settingsLink}
    </button>
  );
}
