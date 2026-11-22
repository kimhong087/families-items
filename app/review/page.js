"use client";

import { redirect } from "next/navigation";
import PageIntro from "../../components/PageIntro";
import PageShell from "../../components/PageShell";
import ReviewQueue from "../../components/ReviewQueue";
import EmptyState from "../../components/EmptyState";
import { createClient } from "../../lib/supabase/client";
import { useLanguage } from "../../lib/language-context";
import { useEffect, useState } from "react";
import "../../components/dashboard.css";

// Reviewer queue. Permission comes from the existing is_reviewer() RPC; people
// who are not reviewers never trigger the pending-entries query. Entries are
// fetched pending-only, oldest first. Publish / Return live in ReviewQueue and
// go through the review_entry RPC (lib/reviewEntry.js).
export default function ReviewPage() {
  const { t } = useLanguage();
  const [isReviewer, setIsReviewer] = useState(false);
  const [entries, setEntries] = useState([]);
  const [loadError, setLoadError] = useState(false);
  const [reviewerError, setReviewerError] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      const supabase = createClient();
      const { data: authData } = await supabase.auth.getUser();
      if (!authData?.user) {
        redirect("/login");
        return;
      }

      try {
        const { data: reviewer, error: reviewerError } = await supabase.rpc("is_reviewer");
        const reviewerStatus = !reviewerError && reviewer === true;
        setIsReviewer(reviewerStatus);
        setReviewerError(!!reviewerError);

        if (reviewerStatus) {
          const { data, error } = await supabase
            .from("entries")
            .select("id, title, khmer_name, description, photo_url, contributor, place, created_at")
            .eq("status", "pending")
            .order("created_at", { ascending: true });
            
          if (error) {
            console.error("Error fetching pending entries:", error);
            setLoadError(true);
          }
          setEntries(data ?? []);
        }
      } catch (err) {
        console.error("Error in review page:", err);
        setLoadError(true);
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
      <PageIntro titleKey="pageIntro.reviewTitle" childrenKey="pageIntro.reviewLead" />
      <div className="container dash">
        {isReviewer ? (
          <ReviewQueue initialEntries={entries} loadError={loadError} />
        ) : (
          <EmptyState title={t("pageIntro.reviewerOnlyTitle")}>
            {reviewerError
              ? t("common.loadError")
              : t("pageIntro.reviewerOnlyLead")}
          </EmptyState>
        )}
      </div>
    </PageShell>
  );
}
