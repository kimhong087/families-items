"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import ContributeForm from "../../components/ContributeForm";
import FormPage from "../../components/FormPage";
import { createClient } from "../../lib/supabase/client";
import { useLanguage } from "../../lib/language-context";

// Only logged-in users can reach the contribute form. This client component
// checks the session first: logged out visitors see a message and a link to
// the login page instead of the form. The form itself re-checks auth at
// submit time as a second line of defense.
export default function ContributePage() {
  const { t } = useLanguage();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkAuth() {
      const supabase = createClient();
      const { data } = await supabase.auth.getUser();
      setUser(data?.user || null);
      setLoading(false);
    }
    checkAuth();
  }, []);

  if (loading) {
    return (
      <FormPage
        titleKey="formPage.contributeTitle"
        leadKey="formPage.contributeLead"
        backHref="/"
        backLabelKey="formPage.backToArchive"
      >
        <p>{t("common.loading")}</p>
      </FormPage>
    );
  }

  return (
    <FormPage
      titleKey="formPage.contributeTitle"
      leadKey="formPage.contributeLead"
      backHref="/"
      backLabelKey="formPage.backToArchive"
    >
      {user ? (
        <ContributeForm />
      ) : (
        <div className="notice notice-info">
          <p style={{ margin: "0 0 10px" }}>{t("notice.needLogin")}</p>
          <Link href="/login" className="btn btn-primary btn-sm">{t("auth.loginButton")}</Link>
        </div>
      )}
    </FormPage>
  );
}
