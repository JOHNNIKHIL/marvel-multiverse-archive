"use client";

import { useEffect, useMemo, useState } from "react";
import catalogue from "../data/mcu-feature-films.json";

type Production = {
  slug: string;
  title: string;
  releaseYear: number;
  status: "RELEASED" | "UPCOMING" | "ANNOUNCED" | string;
  phase: string;
};
type PersonalState = "PLAN_TO_WATCH" | "WATCHING" | "COMPLETED" | "ON_HOLD" | "DROPPED" | "NOT_INTERESTED";
type ArchiveState = { watch: Record<string, PersonalState>; favourites: string[] };
type View = "home" | "library" | "watchlist" | "history" | "universes" | "timelines" | "characters" | "people" | "upcoming" | "favourites";

const productions = catalogue.records as Production[];
const initialState: ArchiveState = { watch: {}, favourites: [] };
const statusLabels: Record<PersonalState, string> = {
  PLAN_TO_WATCH: "Plan to watch", WATCHING: "Currently watching", COMPLETED: "Completed",
  ON_HOLD: "On hold", DROPPED: "Dropped", NOT_INTERESTED: "Not interested",
};
const navGroups: { label: string; items: { id: View; label: string; icon: string; count?: string }[] }[] = [
  { label: "YOUR ARCHIVE", items: [
    { id: "home", label: "Command centre", icon: "⌂" },
    { id: "library", label: "Marvel library", icon: "▦", count: "36" },
    { id: "watchlist", label: "My watchlist", icon: "◷" },
    { id: "history", label: "Watch history", icon: "↺" },
  ]},
  { label: "EXPLORE THE MULTIVERSE", items: [
    { id: "universes", label: "Universes", icon: "◎" },
    { id: "timelines", label: "Timelines", icon: "⌁" },
    { id: "characters", label: "Characters", icon: "♙" },
    { id: "people", label: "Actors & creators", icon: "♧" },
  ]},
  { label: "YOUR COLLECTION", items: [
    { id: "favourites", label: "My favourites", icon: "♡" },
    { id: "upcoming", label: "Upcoming projects", icon: "✧" },
  ]},
];

function phaseGroup(item: Production) {
  return item.phase.includes("INFINITY") ? "infinity" : "multiverse";
}
function displayStatus(item: Production) {
  return item.status === "UPCOMING" ? "UPCOMING" : item.status === "ANNOUNCED" ? "ANNOUNCED" : "RELEASED";
}

export default function Home() {
  const [view, setView] = useState<View>("home");
  const [archive, setArchive] = useState<ArchiveState>(initialState);
  const [ready, setReady] = useState(false);
  const [query, setQuery] = useState("");
  const [sagaFilter, setSagaFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selected, setSelected] = useState<Production | null>(null);
  const [mobileNav, setMobileNav] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
  let restoredArchive: ArchiveState | null = null;

  try {
    const saved = window.localStorage.getItem("mma-personal-archive-v1");

    if (saved) {
      restoredArchive = JSON.parse(saved) as ArchiveState;
    }
  } catch (error) {
    console.error("Unable to restore the personal archive:", error);
  }

  queueMicrotask(() => {
    if (restoredArchive) {
      setArchive(restoredArchive);
    }

    setReady(true);
  });
}, []);
  useEffect(() => {
    if (ready) window.localStorage.setItem("mma-personal-archive-v1", JSON.stringify(archive));
  }, [archive, ready]);

  const completed = Object.values(archive.watch).filter((s) => s === "COMPLETED").length;
  const watching = Object.values(archive.watch).filter((s) => s === "WATCHING").length;
  const planned = Object.values(archive.watch).filter((s) => s === "PLAN_TO_WATCH").length;
  const savedCount = archive.favourites.length;

  const filtered = useMemo(() => productions.filter((item) => {
    const text = `${item.title} ${item.releaseYear} ${item.phase}`.toLowerCase();
    const matchesQuery = text.includes(query.toLowerCase().trim());
    const matchesSaga = sagaFilter === "all" || (sagaFilter === "infinity" ? phaseGroup(item) === "infinity" : phaseGroup(item) === "multiverse");
    const matchesStatus = statusFilter === "all" || item.status === statusFilter;
    if (view === "upcoming") return matchesQuery && item.status !== "RELEASED";
    if (view === "watchlist") return matchesQuery && ["PLAN_TO_WATCH", "WATCHING", "ON_HOLD"].includes(archive.watch[item.slug] ?? "");
    if (view === "history") return matchesQuery && ["COMPLETED", "DROPPED"].includes(archive.watch[item.slug] ?? "");
    if (view === "favourites") return matchesQuery && archive.favourites.includes(item.slug);
    return matchesQuery && matchesSaga && matchesStatus;
  }), [query, sagaFilter, statusFilter, view, archive]);

  function notify(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 2200);
  }
  function setWatchStatus(slug: string, status: PersonalState | "NONE") {
    setArchive((current) => {
      const watch = { ...current.watch };
      if (status === "NONE") delete watch[slug]; else watch[slug] = status;
      return { ...current, watch };
    });
    const label = status === "NONE" ? "Removed from your tracking" : `Marked as ${statusLabels[status]}`;
    notify(label);
  }
  function toggleFavourite(slug: string) {
    const exists = archive.favourites.includes(slug);
    setArchive((current) => ({ ...current, favourites: exists ? current.favourites.filter((x) => x !== slug) : [...current.favourites, slug] }));
    notify(exists ? "Removed from favourites" : "Added to favourites");
  }
  function navigate(next: View) {
    setView(next); setQuery(""); setSagaFilter("all"); setStatusFilter("all"); setMobileNav(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const viewTitle: Record<View, [string, string, string]> = {
    home: ["EARTH-616 / COMMAND CENTRE", "Your universe at a glance", "One archive. Infinite stories."],
    library: ["THE COLLECTION / ALL RECORDS", "Explore the archive", "Every story. Every screen."],
    watchlist: ["YOUR COLLECTION / WATCHLIST", "Your next journey", "Stories waiting to be discovered."],
    history: ["YOUR COLLECTION / WATCH HISTORY", "Your viewing history", "The stories you have completed or paused."],
    universes: ["MULTIVERSE / REALITY INDEX", "Explore the universes", "A growing map of Marvel screen continuities."],
    timelines: ["MULTIVERSE / CHRONOLOGY", "Timeline explorer", "Release order and in-universe chronology are different records."],
    characters: ["THE PEOPLE / CHARACTER INDEX", "Characters", "Discover the heroes, villains and identities across realities."],
    people: ["THE PEOPLE / CAST & CREW", "Actors & creators", "Explore performers and creative contributors."],
    upcoming: ["THE FUTURE / PROJECT TRACKER", "Upcoming projects", "Announced and upcoming entries in the starter catalogue."],
    favourites: ["YOUR COLLECTION / FAVOURITES", "Your favourites", "The productions you want close at hand."],
  };
  const [breadcrumb, kicker, headline] = viewTitle[view];

  return (
    <main className="mma-shell">
      <aside className={`sidebar ${mobileNav ? "sidebar-open" : ""}`}>
        <button className="brand-lockup" onClick={() => navigate("home")} aria-label="Go to command centre">
          <span className="brand-mark">M</span><span className="brand-words"><strong>MARVEL</strong><small>MULTIVERSE ARCHIVE</small></span>
        </button>
        <button className="archive-profile" onClick={() => notify("Personal archive · Local browser profile")}>
          <span className="profile-avatar">NJ</span><span><b>YOUR ARCHIVE</b><small>Personal universe database</small></span><i>•••</i>
        </button>
        {navGroups.map((group) => <div className="nav-group" key={group.label}>
          <div className="nav-caption">{group.label}</div>
          <nav>{group.items.map((item) => <button key={item.id} className={`nav-link ${view === item.id ? "active" : ""}`} onClick={() => navigate(item.id)}>
            <span className="nav-icon">{item.icon}</span><span>{item.label}</span>{item.id === "library" && <small className="nav-count">36</small>}
          </button>)}</nav>
        </div>)}
        <div className="sidebar-bottom"><span className="ready-dot"/><span><b>ARCHIVE STATUS</b><small>Local archive operational</small></span><span className="version">v0.2</span></div>
      </aside>

      <section className="main-area">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMobileNav(!mobileNav)} aria-label="Toggle navigation">☰</button>
          <div className="breadcrumb"><span>EARTH-616</span><i>/</i>{breadcrumb.split(" / ").slice(-1)[0]}</div>
          <div className="topbar-right"><span className="system-status"><i/> ALL SYSTEMS READY</span><span className="top-avatar">NJ</span></div>
        </header>

        <div className="page-content">
          {view === "home" ? <>
            <section className="hero-panel">
              <div className="hero-noise"/><div className="hero-copy">
                <div className="eyebrow"><i/> WELCOME TO YOUR MARVEL UNIVERSE</div>
                <h1>THE<br/><em>MULTIVERSE</em><br/>AWAITS.</h1>
                <p>Your personal home for Marvel on screen. Discover every universe, follow every character, and keep track of every story you&apos;ve watched — or can&apos;t wait to see.</p>
                <div className="hero-actions"><button className="primary-button" onClick={() => navigate("library")}>ENTER THE ARCHIVE <span>↗</span></button><span className="hero-id">PERSONAL ARCHIVE<br/><b>NO. 001</b></span></div>
              </div>
              <div className="orbit-art" aria-label="Earth 616 orbital illustration"><div className="orbit orbit-a"/><div className="orbit orbit-b"/><div className="orbit orbit-c"/><div className="earth-core"><small>EARTH</small><strong>616</strong><small>PRIME REALITY</small></div><span className="orbit-cross horizontal"/><span className="orbit-cross vertical"/><span className="reality-label">MULTIVERSE / 001</span></div>
              <div className="hero-footer"><span>MARVEL MULTIVERSE ARCHIVE</span><span>ONE ARCHIVE. INFINITE STORIES.</span><span>EST. 2026</span></div>
            </section>

            <section className="overview-section">
              <div className="section-topline"><span>YOUR UNIVERSE AT A GLANCE</span><span>LIVE ARCHIVE OVERVIEW</span></div>
              <div className="overview-grid">
                <button className="overview-card" onClick={() => navigate("library")}><span className="overview-icon red">▦</span><span><small>CATALOGUE RECORDS</small><strong>36</strong><em>MCU feature-film starter set</em></span><b>↗</b></button>
                <button className="overview-card" onClick={() => navigate("watchlist")}><span className="overview-icon violet">◷</span><span><small>IN YOUR WATCHLIST</small><strong>{planned + watching}</strong><em>{watching} currently watching</em></span><b>↗</b></button>
                <button className="overview-card" onClick={() => navigate("history")}><span className="overview-icon blue">✓</span><span><small>COMPLETED</small><strong>{completed}</strong><em>Your viewing milestones</em></span><b>↗</b></button>
                <button className="overview-card" onClick={() => navigate("favourites")}><span className="overview-icon gold">♡</span><span><small>FAVOURITES</small><strong>{savedCount}</strong><em>Saved productions</em></span><b>↗</b></button>
              </div>
            </section>

            <section className="content-section" id="sagas">
              <div className="section-heading"><div><span className="eyebrow">PICK YOUR REALITY</span><h2>EXPLORE THE <em>SAGAS</em></h2></div><button className="section-link" onClick={() => navigate("library")}>VIEW ALL COLLECTIONS <b>↗</b></button></div>
              <div className="saga-grid">
                <button className="saga-card saga-red" onClick={() => { navigate("library"); setSagaFilter("infinity"); }}><span className="saga-meta"><small>01 / MARVEL COLLECTION</small><b>21 FILMS</b></span><span className="saga-watermark">I</span><span className="saga-copy"><small>THE INFINITY SAGA</small><strong>The beginning of<br/>everything.</strong></span><span className="saga-years">2008 — 2019 <b>↗</b></span></button>
                <button className="saga-card saga-purple" onClick={() => { navigate("library"); setSagaFilter("multiverse"); }}><span className="saga-meta"><small>02 / MARVEL COLLECTION</small><b>15 FILMS</b></span><span className="saga-watermark">∞</span><span className="saga-copy"><small>THE MULTIVERSE SAGA</small><strong>The universe is just<br/>the start.</strong></span><span className="saga-years">2021 — 2027 <b>↗</b></span></button>
                <button className="saga-card saga-blue" onClick={() => navigate("universes")}><span className="saga-meta"><small>03 / MARVEL COLLECTION</small><b>TO BE EXPLORED</b></span><span className="saga-watermark">✧</span><span className="saga-copy"><small>THE WIDER MARVEL WORLD</small><strong>More worlds. More<br/>stories.</strong></span><span className="saga-years">1939 — PRESENT <b>↗</b></span></button>
              </div>
            </section>

            <section className="content-section archive-destinations">
              <div className="section-heading"><div><span className="eyebrow">YOUR NEXT DESTINATION</span><h2>EXPLORE THE <em>ARCHIVE</em></h2></div><span className="section-index">02 <i>/</i> 04</span></div>
              <div className="destination-grid">
                {([ ["library","▦","Marvel library","Every movie, series, special and short."], ["universes","◎","Multiverse explorer","Worlds, continuities and alternate realities."], ["characters","♙","Characters","Follow heroes, villains and their appearances."], ["people","♧","Actors & creators","Explore cast and creative credits."], ["timelines","⌁","Timeline explorer","Release order and story chronology."], ["watchlist","◷","My watchlist","Keep your next cinematic journey close."]] as [View,string,string,string][]).map(([id,icon,title,description], index) => <button className="destination-card" key={id} onClick={() => navigate(id)}><span className="destination-number">0{index+1}</span><span className="destination-icon">{icon}</span><span className="destination-text"><b>{title}</b><small>{description}</small></span><i>↗</i></button>)}
              </div>
            </section>
            <section className="accuracy-note"><span>✦</span><div><small>ARCHIVE PRINCIPLE</small><h3>Canon is a claim. Evidence is the record.</h3><p>Continuity, release dates and cast credits can be disputed or revised. This archive records sources, verification status and confidence instead of silently treating every fan interpretation as fact.</p></div></section>
          </> : <>
            <section className="view-heading"><div><span className="eyebrow">{kicker}</span><h1>{headline}</h1><p>{view === "library" ? "Search and filter the currently curated MCU feature-film starter catalogue." : view === "watchlist" ? "Your saved plans and active viewing." : view === "history" ? "Your completed and paused viewing records." : "This section is part of the archive roadmap. Its catalogue will be expanded in a later phase."}</p></div><button className="back-home" onClick={() => navigate("home")}>⌂ COMMAND CENTRE</button></section>
            { ["library","watchlist","history","favourites","upcoming"].includes(view) ? <>
              <div className="library-toolbar"><label className="search-box"><span>⌕</span><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search titles, years or phases..."/><kbd>SEARCH</kbd></label>
                {view === "library" && <div className="filter-row"><select value={sagaFilter} onChange={(e) => setSagaFilter(e.target.value)}><option value="all">All sagas</option><option value="infinity">Infinity Saga</option><option value="multiverse">Multiverse Saga</option></select><select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}><option value="all">All release statuses</option><option value="RELEASED">Released</option><option value="UPCOMING">Upcoming</option><option value="ANNOUNCED">Announced</option></select></div>}
              </div>
              <div className="results-line"><span>{filtered.length} RECORD{filtered.length === 1 ? "" : "S"} FOUND</span><span>{view === "library" ? "SOURCE: DISNEY+ MCU FILM GUIDE" : "PERSONAL ARCHIVE · THIS BROWSER"}</span></div>
              {filtered.length ? <div className="production-grid">{filtered.map((item, index) => <article className={`production-card poster-${index % 8}`} key={item.slug}>
                <button className="poster-art" onClick={() => setSelected(item)}><span className="poster-universe">MARVEL STUDIOS</span><span className="poster-glyph">{posterGlyph(item.title)}</span><span className="poster-title">{item.title}</span><span className="poster-year">{item.releaseYear}</span><span className="poster-open">VIEW RECORD ↗</span></button>
                <div className="production-meta"><button className="production-title" onClick={() => setSelected(item)}>{item.title}</button><span>{item.releaseYear} <i>·</i> {displayStatus(item)}</span><div className="production-actions"><button onClick={() => toggleFavourite(item.slug)} className={archive.favourites.includes(item.slug) ? "is-favourite" : ""} aria-label="Toggle favourite">{archive.favourites.includes(item.slug) ? "♥" : "♡"}</button><button onClick={() => setSelected(item)}>DETAILS ↗</button></div></div>
              </article>)}</div> : <div className="empty-state"><span>◎</span><h3>Nothing in this dimension yet.</h3><p>Try changing your search or filters, or explore the full catalogue.</p><button onClick={() => { setQuery(""); setSagaFilter("all"); setStatusFilter("all"); if (view !== "library") navigate("library"); }}>RESET EXPLORATION</button></div>}
            </> : <div className="roadmap-panel"><div className="roadmap-orbit">◎</div><span className="eyebrow">ARCHIVE EXPANSION IN PROGRESS</span><h2>This dimension is being mapped.</h2><p>The navigation is established, but this section needs its own verified records and dedicated explorer. It will be developed in the next archive phase.</p><button className="primary-button" onClick={() => navigate("library")}>BROWSE AVAILABLE RECORDS ↗</button></div>}
          </>}
          <footer className="page-footer"><span>MARVEL MULTIVERSE ARCHIVE</span><span>PERSONAL PROJECT · NOT AFFILIATED WITH MARVEL OR DISNEY</span><span>PHASE 1 · LOCAL TRACKING</span></footer>
        </div>
      </section>

      {selected && <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setSelected(null); }}><section className="detail-modal" role="dialog" aria-modal="true" aria-label={`${selected.title} details`}><button className="modal-close" onClick={() => setSelected(null)}>×</button><div className="modal-art"><span>MARVEL STUDIOS</span><strong>{posterGlyph(selected.title)}</strong><small>{selected.title}</small></div><div className="modal-content"><span className="eyebrow">PRODUCTION RECORD / {selected.releaseYear}</span><h2>{selected.title}</h2><p>{selected.phase}</p><div className="detail-facts"><span><small>RELEASE YEAR</small><b>{selected.releaseYear}</b></span><span><small>RELEASE STATUS</small><b>{displayStatus(selected)}</b></span><span><small>CONTINUITY</small><b>MCU · STARTER CATALOGUE</b></span></div><label className="status-label">YOUR VIEWING STATUS</label><select className="status-select" value={archive.watch[selected.slug] ?? "NONE"} onChange={(e) => setWatchStatus(selected.slug, e.target.value as PersonalState | "NONE")}><option value="NONE">Not tracked</option><option value="PLAN_TO_WATCH">Plan to watch</option><option value="WATCHING">Currently watching</option><option value="COMPLETED">Completed</option><option value="ON_HOLD">On hold</option><option value="DROPPED">Dropped</option><option value="NOT_INTERESTED">Not interested</option></select><button className={`modal-favourite ${archive.favourites.includes(selected.slug) ? "is-favourite" : ""}`} onClick={() => toggleFavourite(selected.slug)}>{archive.favourites.includes(selected.slug) ? "♥ SAVED TO FAVOURITES" : "♡ ADD TO FAVOURITES"}</button><p className="modal-disclaimer">Catalogue scope: MCU feature films listed in the starter dataset. This record does not yet contain verified cast, synopsis or continuity citations.</p></div></section></div>}
      {toast && <div className="toast-message">✓ &nbsp;{toast}</div>}
    </main>
  );
}

function posterGlyph(title: string) {
  const glyphs: Record<string,string> = { "Iron Man":"I", "The Avengers":"A", "Thor":"⚡", "Black Panther":"✦", "Doctor Strange":"◉", "Captain America: The First Avenger":"★", "Guardians of the Galaxy":"✧", "Avengers: Endgame":"A" };
  return glyphs[title] ?? title.split(/\s+/).map((part) => part[0]).slice(0,2).join("").toUpperCase();
}
