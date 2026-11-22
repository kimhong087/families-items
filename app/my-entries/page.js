"use client";

import { redirect } from "next/navigation";
import MyEntriesList from "../../components/MyEntriesList";
import PageIntro from "../../components/PageIntro";
import PageShell from "../../components/PageShell";
import { createClient } from "../../lib/supabase/client";
import { useLanguage } from "../../lib/language-context";
import { useEffect, useState } from "react";
import "../../components/dashboard.css";

export default function MyEntriesPage() {
  const { t } = useLanguage();
  const [entries, setEntries] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      const supabase = createClient();
      const { data: authData } = await supabase.auth.getUser();
      const currentUser = authData?.user;

      if (!currentUser) {
        redirect("/login");
        return;
      }

      // currentUser is used for redirect if not logged in

      try {
        const { data: entriesData, error: entriesError } = await supabase
          .from("entries")
          .select("id, title, khmer_name, description, photo_url, status, created_at")
          .eq("owner", currentUser.id)
          .order("created_at", { ascending: false });

        if (entriesError) {
          console.error("Error fetching user entries:", entriesError);
          setError(entriesError.message);
        } else {
          setEntries(entriesData || []);
        }
      } catch (err) {
        console.error("Error loading entries:", err);
        setError("Failed to load entries");
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  if (loading) {
    return (
      <PageShell>
        <div className="container">
          <p>{t("common.loading")}</p>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <PageIntro titleKey="pageIntro.myEntriesTitle" childrenKey="pageIntro.myEntriesLead" />
      <div className="container dash">
        {error && (
          <p role="alert" className="notice notice-error queue-note">
            {t("dashboard.loadError")}
          </p>
        )}
        <MyEntriesList entries={entries} />
      </div>
    </PageShell>
  );
}
