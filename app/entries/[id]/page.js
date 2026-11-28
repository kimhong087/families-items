"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import collection from "../../../collection.config.js";
import DeleteEntryButton from "../../../components/DeleteEntryButton";
import { LotusSpray } from "../../../components/Lotus";
import MetaRow from "../../../components/MetaRow";
import PageShell from "../../../components/PageShell";
import StatusBadge from "../../../components/StatusBadge";
import { formatDate } from "../../../lib/formatDate";
import { translateDescription } from "../../../lib/translateDescription";
import { createClient } from "../../../lib/supabase/client";
import { useLanguage } from "../../../lib/language-context";
import "../../../components/detail.css";

// Entry detail page. It is also the redirect target after a successful edit.
// Only real entries columns are shown: title, khmer_name, photo_url,
// description, contributor, place, created_at. "Source" is the archive-level
// source from collection.config.js (the table has no per-entry source).
export default function EntryPage({ params }) {
  const { t, language } = useLanguage();
  const [entry, setEntry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isOwner, setIsOwner] = useState(false);
  useEffect(() => {
    async function loadData() {
      try {
        const { id } = await params;
        const supabase = createClient();
        
        const { data: authData } = await supabase.auth.getUser();
        const currentUser = authData?.user ?? null;

        const { data: entryData, error: entryError } = await supabase
          .from("entries")
          .select("*")
          .eq("id", id)
          .single();

        if (entryError || !entryData) {
          notFound();
          return;
        }

        // Non-published entries are visible only to their owner.
        if (entryData.status !== "published" && (!currentUser || currentUser.id !== entryData.owner)) {
          notFound();
          return;
        }

        setEntry(entryData);
        setIsOwner(Boolean(currentUser && currentUser.id === entryData.owner));
      } catch (err) {
        console.error("Error loading entry:", err);
        setError("Failed to load entry");
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [params]);

  if (loading) {
    return (
      <PageShell>
        <div className="container">
          <p>{t("common.loading")}</p>
        </div>
      </PageShell>
    );
  }

  if (error || !entry) {
    return (
      <PageShell>
        <div className="container">
          <p className="notice notice-error">{error || "Entry not found"}</p>
        </div>
      </PageShell>
    );
  }

  // Translate description based on current language
  const translatedDescription = translateDescription(entry.description, language);

  return (
    <PageShell>
      <article className="detail">
        <LotusSpray className="detail-lotus" />
        <div className="container">
          <Link href="/" className="back-link">← {t("entry.backToArchive")}</Link>

          <div className="detail-grid">
            <div className="detail-photo">
              <div className="detail-photo-frame">
                {entry.photo_url && entry.photo_url.trim() && (
                  <Image
                    src={entry.photo_url.trim()}
                    alt={entry.title}
                    width={800}
                    height={600}
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 800px"
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover'
                    }}
                    quality={90}
                    placeholder="blur"
                    blurDataURL="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODAwIiBoZWlnaHQ9IjYwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZTNlY2U2Ii8+PC9zdmc+"
                  />
                )}
              </div>
            </div>

            <div>
              {entry.khmer_name && <h1 className="detail-title detail-title-khmer">{entry.khmer_name}</h1>}
              <h2 className="detail-title detail-title-english">{entry.title}</h2>
              {entry.status !== "published" && (
                <div className="detail-status"><StatusBadge status={entry.status} /></div>
              )}

              <div className="meta-list">
                <MetaRow label={t("entry.contributor")} icon={<><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" /></>}>
                  {entry.contributor}
                </MetaRow>
                <MetaRow label={t("entry.placeOfOrigin")} icon={<><path d="M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11Z" /><circle cx="12" cy="10" r="2.5" /></>}>
                  {entry.place}
                </MetaRow>
                {entry.created_at && (
                  <MetaRow label={t("entry.dateAdded")} icon={<><rect x="4" y="5" width="16" height="16" rx="2" /><path d="M4 10h16M9 3v4M15 3v4" /></>}>
                    {formatDate(entry.created_at, true)}
                  </MetaRow>
                )}
                <MetaRow label={t("entry.source")} icon={<><path d="M5 4h10a4 4 0 0 1 4 4v12H9a4 4 0 0 1-4-4Z" /><path d="M9 9h6M9 13h6" /></>}>
                  {collection.source}
                </MetaRow>
              </div>

              <p className="detail-story">{translatedDescription}</p>

              {isOwner && (
                <div className="detail-actions">
                  <Link href={`/entries/${entry.id}/edit`} className="btn btn-primary">{t("entry.editButton")}</Link>
                  <DeleteEntryButton entryId={entry.id} />
                </div>
              )}
            </div>
          </div>

          <div className="detail-quote">
            <p>{t("entry.smallObjectsQuote")}</p>
            <hr />
          </div>
        </div>
      </article>
    </PageShell>
  );
}
