"use client";

import { LotusSpray } from "./Lotus";
import { useLanguage } from "../lib/language-context";

// Heading block for dashboard-style pages (My Entries, Pending Entries).
export default function PageIntro({ titleKey, childrenKey }) {
  const { t } = useLanguage();
  
  return (
    <div className="container page-intro">
      <LotusSpray className="deco-corner" />
      <p className="kicker">{t("common.khmerLivingArchive")}</p>
      <h1>{t(titleKey)}</h1>
      <p className="lead">{t(childrenKey)}</p>
    </div>
  );
}
