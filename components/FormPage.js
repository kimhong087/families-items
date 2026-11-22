"use client";

import Link from "next/link";
import { LotusSpray } from "./Lotus";
import PageShell from "./PageShell";
import { useLanguage } from "../lib/language-context";
import "./form.css";

// Frame shared by /contribute and /entries/[id]/edit: illustrated side panel
// on the left, heading + form on the right.
export default function FormPage({ titleKey, leadKey, backHref, backLabelKey, leadParams, children }) {
  const { t } = useLanguage();
  
  return (
    <PageShell>
      <div className="container">
        <div className="form-layout">
          <div className="form-side">
            <p>{t("formPage.sideText")}</p>
          </div>
          <div className="form-main">
            <LotusSpray className="deco-corner" />
            <p className="kicker">{t("common.khmerLivingArchive")}</p>
            <h1>{t(titleKey)}</h1>
            <p className="lead">{t(leadKey, leadParams)}</p>
            {children}
          </div>
        </div>
        <Link href={backHref} className="back-link" style={{ marginTop: 24 }}>← {t(backLabelKey)}</Link>
      </div>
    </PageShell>
  );
}
