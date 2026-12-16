"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

type WatchStatus =
  | "NOT_STARTED"
  | "PLAN_TO_WATCH"
  | "WATCHING"
  | "COMPLETED"
  | "ON_HOLD"
  | "DROPPED"
  | "REWATCH"
  | "NOT_INTERESTED";

type MediaItem = {
  id: string;
  slug: string;
  title: string;
  mediaType: string;
  status: string;
  releaseYear: number | null;
  synopsis?: string | null;
  posterUrl?: string | null;
  runtimeMinutes?: number | null;
  userStates?: Array<{
    status: WatchStatus;
    personalRating: number | string | null;
    review: string | null;
    privateNotes: string | null;
    isFavourite: boolean;
    rewatchCount: number;
  }>;
  favourites?: Array<{ id: string }>;
  seasons?: Array<{
    id: string;
    seasonNumber: number;
    title: string | null;
    episodes: Array<{
      id: string;
      episodeNumber: number;
      title: string;
      progress: Array<{ isWatched: boolean; rating: number | string | null; notes: string | null }>;
    }>;
  }>;
};

type Tracking = {
  id: string;
  status: WatchStatus;
  personalRating: number | string | null;
  review: string | null;
  privateNotes: string | null;
  isFavourite: boolean;
  rewatchCount: number;
  mediaItem: { slug: string; title: string; mediaType: string; releaseYear: number | null };
};

type Session = {
  id: string;
  watchedAt: string;
  minutesWatched: number | null;
  sessionType: string | null;
  notes: string | null;
  mediaItem: { title: string; slug: string };
  episode?: { title: string; episodeNumber: number } | null;
};

type Collection = {
  id: string;
  name: string;
  description: string | null;
  items: Array<{
    id: string;
    mediaItem: { slug: string; title: string; mediaType: string; releaseYear: number | null };
  }>;
};

type ArchivePayload = {
  catalogue: MediaItem[];
  tracking: Tracking[];
  recentSessions: Session[];
  statistics: {
    catalogueCount: number;
    trackedCount: number;
    completedCount: number;
    watchingCount: number;
    plannedCount: number;
    favouriteCount: number;
    totalSessions: number;
    totalMinutes: number;
  };
};

const STATUS_OPTIONS: Array<{ value: WatchStatus; label: string }> = [
  { value: "NOT_STARTED", label: "Not started" },
  { value: "PLAN_TO_WATCH", label: "Plan to watch" },
  { value: "WATCHING", label: "Watching" },
  { value: "COMPLETED", label: "Completed" },
  { value: "ON_HOLD", label: "On hold" },
  { value: "DROPPED", label: "Dropped" },
  { value: "REWATCH", label: "Rewatch" },
  { value: "NOT_INTERESTED", label: "Not interested" },
];

const styles: Record<string, React.CSSProperties> = {
  shell: { minHeight: "100vh", background: "#090b12", color: "#edf0f7", padding: "30px clamp(16px,4vw,64px)", fontFamily: "Arial, sans-serif" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 18, flexWrap: "wrap", borderBottom: "1px solid #282d3a", paddingBottom: 22, marginBottom: 26 },
  eyebrow: { color: "#ef5264", fontSize: 10, letterSpacing: 2, fontWeight: 700, textTransform: "uppercase" },
  title: { fontSize: "clamp(28px,4vw,46px)", letterSpacing: -1.5, margin: "8px 0 4px" },
  muted: { color: "#9299aa", fontSize: 13, lineHeight: 1.6 },
  button: { background: "#171c29", color: "#e9edf6", border: "1px solid #343b4d", borderRadius: 7, padding: "9px 12px", cursor: "pointer", fontSize: 12 },
  primary: { background: "#b92d42", color: "white", border: "1px solid #d4475c", borderRadius: 7, padding: "10px 14px", cursor: "pointer", fontSize: 12, fontWeight: 700 },
  input: { background: "#111622", color: "#f3f5fa", border: "1px solid #343b4d", borderRadius: 7, padding: "11px 12px", minWidth: 0, width: "100%", boxSizing: "border-box" },
  panel: { background: "#10141e", border: "1px solid #252b39", borderRadius: 11, padding: 18 },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: 12, marginBottom: 24 },
  metric: { background: "#10141e", border: "1px solid #252b39", borderRadius: 10, padding: 16 },
  metricValue: { display: "block", fontSize: 30, fontWeight: 750, marginTop: 8 },
  cardGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))", gap: 13 },
  card: { background: "#10141e", border: "1px solid #252b39", borderRadius: 10, padding: 15, display: "flex", flexDirection: "column", gap: 10, minWidth: 0 },
  row: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap" },
  select: { background: "#111622", color: "#e9edf6", border: "1px solid #343b4d", borderRadius: 7, padding: "9px 10px", maxWidth: "100%" },
  sectionTitle: { fontSize: 17, margin: "0 0 13px" },
  danger: { color: "#ff9ba7", fontSize: 12 },
};

export default function PersistentArchivePage() {
  const [payload, setPayload] = useState<ArchivePayload | null>(null);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [selectedSlug, setSelectedSlug] = useState("");
  const [rating, setRating] = useState("8");
  const [review, setReview] = useState("");
  const [privateNotes, setPrivateNotes] = useState("");
  const [sessionMinutes, setSessionMinutes] = useState("");
  const [sessionNotes, setSessionNotes] = useState("");
  const [collectionName, setCollectionName] = useState("");
  const [collectionDescription, setCollectionDescription] = useState("");
  const [collectionTarget, setCollectionTarget] = useState("");
  const [collectionProduction, setCollectionProduction] = useState("");

  const loadArchive = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [archiveResponse, collectionResponse] = await Promise.all([
        fetch("/api/archive", { cache: "no-store" }),
        fetch("/api/archive/collections", { cache: "no-store" }),
      ]);
      const archiveData = await archiveResponse.json();
      const collectionData = await collectionResponse.json();
      if (!archiveResponse.ok) throw new Error(archiveData.error ?? "Unable to load archive.");
      if (!collectionResponse.ok) throw new Error(collectionData.error ?? "Unable to load collections.");
      setPayload(archiveData as ArchivePayload);
      setCollections((collectionData.collections ?? []) as Collection[]);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unexpected archive error.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Defer the initial fetch to a scheduled browser task. This keeps the
    // effect focused on scheduling external work rather than synchronously
    // invoking a function that updates React state.
    const timer = window.setTimeout(() => {
      void loadArchive();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [loadArchive]);

  const selected = payload?.catalogue.find((item) => item.slug === selectedSlug) ?? null;
  const visibleItems = useMemo(() => {
    const records = payload?.catalogue ?? [];
    const needle = query.trim().toLowerCase();
    return records.filter((item) => {
      const state = item.userStates?.[0]?.status ?? "NOT_STARTED";
      const matchesQuery = !needle || `${item.title} ${item.releaseYear ?? ""} ${item.mediaType}`.toLowerCase().includes(needle);
      const matchesStatus = statusFilter === "ALL" || state === statusFilter;
      const matchesType = typeFilter === "ALL" || item.mediaType === typeFilter;
      return matchesQuery && matchesStatus && matchesType;
    });
  }, [payload, query, statusFilter, typeFilter]);

  async function requestJson(url: string, method: string, body?: unknown) {
    const response = await fetch(url, {
      method,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error ?? `Request failed (${response.status}).`);
    return data;
  }

  async function saveTracking(slug: string, changes: Record<string, unknown>) {
    try {
      await requestJson("/api/archive", "PATCH", { slug, ...changes });
      setNotice("Archive record saved.");
      await loadArchive();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to save record.");
    }
  }

  async function openEditor(item: MediaItem) {
    setSelectedSlug(item.slug);
    const state = item.userStates?.[0];
    setRating(state?.personalRating == null ? "8" : String(state.personalRating));
    setReview(state?.review ?? "");
    setPrivateNotes(state?.privateNotes ?? "");
  }

  async function logSession() {
    if (!selected) return;
    try {
      await requestJson("/api/archive/sessions", "POST", {
        slug: selected.slug,
        minutesWatched: sessionMinutes ? Number(sessionMinutes) : undefined,
        sessionType: "WATCH",
        notes: sessionNotes,
      });
      setSessionMinutes("");
      setSessionNotes("");
      setNotice("Viewing session recorded.");
      await loadArchive();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to record session.");
    }
  }

  async function createCollection(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      await requestJson("/api/archive/collections", "POST", {
        name: collectionName,
        description: collectionDescription,
      });
      setCollectionName("");
      setCollectionDescription("");
      setNotice("Collection created.");
      await loadArchive();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to create collection.");
    }
  }

  async function addToCollection() {
    if (!collectionTarget || !collectionProduction) return;
    try {
      await requestJson("/api/archive/collections/items", "POST", {
        collectionId: collectionTarget,
        slug: collectionProduction,
      });
      setNotice("Production added to collection.");
      await loadArchive();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to add production.");
    }
  }

  async function removeFromCollection(collectionId: string, slug: string) {
    try {
      await requestJson(`/api/archive/collections/items?collectionId=${encodeURIComponent(collectionId)}&slug=${encodeURIComponent(slug)}`, "DELETE");
      setNotice("Production removed from collection.");
      await loadArchive();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to remove production.");
    }
  }

  const stats = payload?.statistics;
  const types = Array.from(new Set((payload?.catalogue ?? []).map((item) => item.mediaType))).sort();

  return (
    <main style={styles.shell}>
      <header style={styles.header}>
        <div>
          <div style={styles.eyebrow}>MMA / Persistent archive workspace</div>
          <h1 style={styles.title}>YOUR MULTIVERSE. YOUR RECORD.</h1>
          <p style={styles.muted}>Database-backed viewing tracker, session history, ratings and personal collections.</p>
        </div>
        <div style={styles.row}>
          <Link href="/" style={{ ...styles.button, textDecoration: "none" }}>← Command centre</Link>
          <button style={styles.button} onClick={() => void loadArchive()} disabled={loading}>↻ Refresh</button>
        </div>
      </header>

      <section style={styles.grid}>
        {[
          ["Catalogue", stats?.catalogueCount ?? 0],
          ["Tracked", stats?.trackedCount ?? 0],
          ["Completed", stats?.completedCount ?? 0],
          ["Currently watching", stats?.watchingCount ?? 0],
          ["Planned", stats?.plannedCount ?? 0],
          ["Favourites", stats?.favouriteCount ?? 0],
          ["Watch sessions", stats?.totalSessions ?? 0],
          ["Minutes watched", stats?.totalMinutes ?? 0],
        ].map(([label, value]) => (
          <div key={String(label)} style={styles.metric}>
            <span style={styles.muted}>{label}</span>
            <strong style={styles.metricValue}>{Number(value).toLocaleString()}</strong>
          </div>
        ))}
      </section>

      {notice && <p role="status" style={{ color: "#8fe0b0", fontSize: 13 }}>{notice}</p>}
      {error && <p role="alert" style={styles.danger}>{error}</p>}
      {loading && <p style={styles.muted}>Synchronising with the archive database…</p>}

      <section style={{ ...styles.panel, marginBottom: 22 }}>
        <div style={styles.row}>
          <h2 style={styles.sectionTitle}>Catalogue & viewing tracker</h2>
          <span style={styles.muted}>{visibleItems.length} / {payload?.catalogue.length ?? 0} records</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "minmax(180px,2fr) repeat(2,minmax(130px,1fr))", gap: 10, marginBottom: 16 }}>
          <input style={styles.input} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search titles, years, media type…" />
          <select style={styles.select} value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option value="ALL">All viewing statuses</option>
            {STATUS_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
          <select style={styles.select} value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}>
            <option value="ALL">All media types</option>
            {types.map((type) => <option key={type} value={type}>{type.replaceAll("_", " ")}</option>)}
          </select>
        </div>

        {payload && payload.catalogue.length === 0 && (
          <div style={{ ...styles.panel, background: "#17131a" }}>
            <strong>No database catalogue records yet.</strong>
            <p style={styles.muted}>The current homepage starter catalogue is still browser/static data. The API workspace reads records from Supabase. Seed/import your catalogue into the MediaItem table before tracking titles here.</p>
          </div>
        )}

        <div style={styles.cardGrid}>
          {visibleItems.map((item) => {
            const state = item.userStates?.[0];
            const currentStatus = state?.status ?? "NOT_STARTED";
            return (
              <article key={item.id} style={styles.card}>
                <div style={styles.row}>
                  <span style={styles.eyebrow}>{item.mediaType.replaceAll("_", " ")}</span>
                  <span style={styles.muted}>{item.releaseYear ?? "Year unknown"}</span>
                </div>
                <strong style={{ fontSize: 17 }}>{item.title}</strong>
                <span style={styles.muted}>{item.status.replaceAll("_", " ")}{item.runtimeMinutes ? ` · ${item.runtimeMinutes} min` : ""}</span>
                <select
                  aria-label={`Viewing status for ${item.title}`}
                  style={styles.select}
                  value={currentStatus}
                  onChange={(event) => void saveTracking(item.slug, { status: event.target.value })}
                >
                  {STATUS_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                </select>
                <div style={styles.row}>
                  <button style={styles.button} onClick={() => void saveTracking(item.slug, { isFavourite: !state?.isFavourite })}>
                    {state?.isFavourite ? "♥ Favourite" : "♡ Add favourite"}
                  </button>
                  <button style={styles.primary} onClick={() => void openEditor(item)}>Details & log</button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {selected && (
        <section style={{ ...styles.panel, marginBottom: 22, borderColor: "#8c3345" }}>
          <div style={styles.row}>
            <div><div style={styles.eyebrow}>PERSONAL RECORD</div><h2 style={styles.sectionTitle}>{selected.title}</h2></div>
            <button style={styles.button} onClick={() => setSelectedSlug("")}>Close</button>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 12 }}>
            <label style={styles.muted}>Personal rating (0–10)
              <input style={styles.input} type="number" min="0" max="10" step="0.1" value={rating} onChange={(event) => setRating(event.target.value)} />
            </label>
            <label style={styles.muted}>Review
              <textarea style={{ ...styles.input, minHeight: 92, resize: "vertical" }} value={review} onChange={(event) => setReview(event.target.value)} />
            </label>
            <label style={styles.muted}>Private notes
              <textarea style={{ ...styles.input, minHeight: 92, resize: "vertical" }} value={privateNotes} onChange={(event) => setPrivateNotes(event.target.value)} />
            </label>
          </div>
          <div style={{ ...styles.row, justifyContent: "flex-start", marginTop: 12 }}>
            <button style={styles.primary} onClick={() => void saveTracking(selected.slug, { rating: rating === "" ? null : Number(rating), review, privateNotes })}>Save personal record</button>
          </div>
          <hr style={{ borderColor: "#292f3d", margin: "20px 0" }} />
          <h3 style={styles.sectionTitle}>Log a viewing session</h3>
          <div style={{ display: "grid", gridTemplateColumns: "minmax(120px,180px) minmax(200px,1fr) auto", gap: 10 }}>
            <input style={styles.input} type="number" min="1" max="1440" value={sessionMinutes} onChange={(event) => setSessionMinutes(event.target.value)} placeholder="Minutes watched" />
            <input style={styles.input} value={sessionNotes} onChange={(event) => setSessionNotes(event.target.value)} placeholder="Session notes (optional)" />
            <button style={styles.primary} onClick={() => void logSession()}>Record session</button>
          </div>
          {selected.seasons?.length ? (
            <div style={{ marginTop: 20 }}>
              <h3 style={styles.sectionTitle}>Episode progress</h3>
              {selected.seasons.map((season) => (
                <div key={season.id} style={{ marginBottom: 12 }}>
                  <strong>Season {season.seasonNumber}{season.title ? ` · ${season.title}` : ""}</strong>
                  {season.episodes.map((episode) => {
                    const progress = episode.progress?.[0];
                    return (
                      <label key={episode.id} style={{ display: "flex", gap: 9, alignItems: "center", padding: "8px 0", color: "#c8ccda", fontSize: 13 }}>
                        <input
                          type="checkbox"
                          checked={Boolean(progress?.isWatched)}
                          onChange={async (event) => {
                            try {
                              await requestJson("/api/archive/episodes", "PATCH", { episodeId: episode.id, isWatched: event.target.checked });
                              setNotice("Episode progress updated.");
                              await loadArchive();
                            } catch (caught) {
                              setError(caught instanceof Error ? caught.message : "Unable to update episode.");
                            }
                          }}
                        />
                        E{episode.episodeNumber}: {episode.title}
                      </label>
                    );
                  })}
                </div>
              ))}
            </div>
          ) : null}
        </section>
      )}

      <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 14, marginBottom: 22 }}>
        <div style={styles.panel}>
          <h2 style={styles.sectionTitle}>Create a collection</h2>
          <form onSubmit={createCollection} style={{ display: "grid", gap: 10 }}>
            <input style={styles.input} required minLength={2} maxLength={100} value={collectionName} onChange={(event) => setCollectionName(event.target.value)} placeholder="Collection name" />
            <textarea style={{ ...styles.input, minHeight: 72 }} value={collectionDescription} onChange={(event) => setCollectionDescription(event.target.value)} placeholder="Description (optional)" />
            <button style={styles.primary} type="submit">Create collection</button>
          </form>
        </div>
        <div style={styles.panel}>
          <h2 style={styles.sectionTitle}>Add a title to a collection</h2>
          <div style={{ display: "grid", gap: 10 }}>
            <select style={styles.select} value={collectionTarget} onChange={(event) => setCollectionTarget(event.target.value)}>
              <option value="">Choose collection</option>
              {collections.map((collection) => <option key={collection.id} value={collection.id}>{collection.name}</option>)}
            </select>
            <select style={styles.select} value={collectionProduction} onChange={(event) => setCollectionProduction(event.target.value)}>
              <option value="">Choose production</option>
              {(payload?.catalogue ?? []).map((item) => <option key={item.id} value={item.slug}>{item.title}</option>)}
            </select>
            <button style={styles.primary} onClick={() => void addToCollection()} disabled={!collectionTarget || !collectionProduction}>Add to collection</button>
          </div>
        </div>
      </section>

      <section style={{ ...styles.panel, marginBottom: 22 }}>
        <h2 style={styles.sectionTitle}>Your collections</h2>
        {collections.length === 0 ? <p style={styles.muted}>No collections created yet.</p> : collections.map((collection) => (
          <div key={collection.id} style={{ borderTop: "1px solid #292f3d", padding: "13px 0" }}>
            <div style={styles.row}><strong>{collection.name}</strong><span style={styles.muted}>{collection.items.length} titles</span></div>
            {collection.description && <p style={styles.muted}>{collection.description}</p>}
            {collection.items.map((entry) => (
              <div key={entry.id} style={{ ...styles.row, padding: "6px 0" }}>
                <span style={{ fontSize: 13 }}>{entry.mediaItem.title} <span style={styles.muted}>({entry.mediaItem.releaseYear ?? "—"})</span></span>
                <button style={styles.button} onClick={() => void removeFromCollection(collection.id, entry.mediaItem.slug)}>Remove</button>
              </div>
            ))}
          </div>
        ))}
      </section>

      <section style={styles.panel}>
        <h2 style={styles.sectionTitle}>Recent viewing sessions</h2>
        {!payload?.recentSessions.length ? <p style={styles.muted}>Your viewing sessions will appear here after you log them.</p> : payload.recentSessions.map((session) => (
          <div key={session.id} style={{ ...styles.row, borderTop: "1px solid #292f3d", padding: "10px 0" }}>
            <div><strong style={{ fontSize: 13 }}>{session.mediaItem.title}</strong><div style={styles.muted}>{new Date(session.watchedAt).toLocaleString()}{session.sessionType ? ` · ${session.sessionType}` : ""}</div></div>
            <span style={styles.muted}>{session.minutesWatched ? `${session.minutesWatched} min` : "Duration not set"}</span>
          </div>
        ))}
      </section>

      <footer style={{ marginTop: 24, padding: 15, border: "1px solid #49333a", borderRadius: 8, background: "#171118" }}>
        <strong style={{ color: "#ffbdc5", fontSize: 12 }}>Deployment safety notice</strong>
        <p style={{ ...styles.muted, marginBottom: 0 }}>This personal archive intentionally has no authentication. Anyone who can reach a public deployment may be able to read or change its records. Keep the deployment private or protect it at the hosting/network layer.</p>
      </footer>
    </main>
  );
}
