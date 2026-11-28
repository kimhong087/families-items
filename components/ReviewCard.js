import { formatDate } from "../lib/formatDate";
import DashThumb from "./DashThumb";
import { useLanguage } from "../lib/language-context";
import { translateDescription } from "../lib/translateDescription";
import "./dashboard.css";

// One pending entry with Publish / Return. `busy` is "publishing", "returning"
// or null; both buttons lock while a decision is being saved.
export default function ReviewCard({ entry, busy, leaving, onDecision }) {
  const { t, language } = useLanguage();
  const translatedDescription = translateDescription(entry.description, language);
  
  return (
    <article className="dash-card" data-leaving={leaving}>
      <DashThumb src={entry.photo_url} alt={entry.title} />
      <div>
        {entry.khmer_name && <h2 className="dash-title dash-title-khmer">{entry.khmer_name}</h2>}
        <h3 className="dash-title dash-title-english">{entry.title}</h3>
        <p className="dash-desc">{translatedDescription}</p>
        <p className="dash-meta">
          {[entry.contributor && `${t("entry.by")} ${entry.contributor}`, entry.place].filter(Boolean).join(" · ")}
        </p>
      </div>
      <div className="dash-side">
        <span className="dash-date">{formatDate(entry.created_at)}</span>
        <div className="dash-actions">
          <button type="button" className="btn btn-primary btn-sm" disabled={Boolean(busy)} onClick={() => onDecision(entry, "published")}>
            {busy === "published" ? t("review.publishing") : t("review.publish")}
          </button>
          <button type="button" className="btn btn-danger-outline btn-sm" disabled={Boolean(busy)} onClick={() => onDecision(entry, "returned")}>
            {busy === "returned" ? t("review.returning") : t("review.reject")}
          </button>
        </div>
      </div>
    </article>
  );
}
