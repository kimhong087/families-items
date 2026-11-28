"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../lib/supabase/client";
import { useLanguage } from "../lib/language-context";

// Owner-only delete control for the entry detail page. The detail page only
// renders it for the owner, the delete query is additionally filtered by the
// signed-in user's id, and Supabase RLS remains the real enforcement.
export default function DeleteEntryButton({ entryId }) {
  const router = useRouter();
  const { t } = useLanguage();
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [message, setMessage] = useState("");
  const confirmButtonRef = useRef(null);

  // Move keyboard focus to the confirm button so the two-step flow is
  // reachable without hunting for it.
  useEffect(() => {
    if (confirming && confirmButtonRef.current) {
      confirmButtonRef.current.focus();
    }
  }, [confirming]);

  async function handleDelete() {
    if (deleting) return;
    setDeleting(true);
    setMessage("");

    try {
      const supabase = createClient();
      const { data: authData, error: authError } = await supabase.auth.getUser();
      if (authError || !authData.user) {
        setMessage(t("notice.needLogin"));
        return;
      }

      const { data, error } = await supabase
        .from("entries")
        .delete()
        .eq("id", entryId)
        .eq("owner", authData.user.id)
        .select();

      // .select() returns the deleted rows. An empty result means nothing was
      // deleted (e.g. RLS or the owner filter blocked it).
      if (error || !data || data.length === 0) {
        console.error("Entry delete failed:", error ?? data);
        setMessage(t("notice.changeNotSaved"));
        return;
      }

      router.push("/");
    } catch (err) {
      console.error("Entry delete failed:", err);
      setMessage(t("notice.changeNotSaved"));
    } finally {
      setDeleting(false);
    }
  }

  return !confirming ? (
    <button type="button" className="btn btn-danger-outline" onClick={() => setConfirming(true)}>
      {t("common.delete")}
    </button>
  ) : (
    <div className="delete-confirm">
      <span className="delete-confirm-text" role="alert">
        {t("entry.confirmDelete")}
      </span>
      <button
        type="button"
        ref={confirmButtonRef}
        className="btn btn-danger"
        onClick={handleDelete}
        disabled={deleting}
      >
        {deleting ? t("common.deleting") : t("common.confirm")}
      </button>
      <button
        type="button"
        className="btn btn-outline"
        onClick={() => {
          setConfirming(false);
          setMessage("");
        }}
        disabled={deleting}
      >
        {t("common.cancel")}
      </button>
      {message && (
        <p role="alert" className="delete-confirm-message">
          {message}
        </p>
      )}
    </div>
  );
}
