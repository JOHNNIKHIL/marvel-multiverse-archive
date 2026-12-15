const highlights = [
  { label: "Catalogue records", value: "36", detail: "MCU films in starter dataset", icon: "▣" },
  { label: "Universes", value: "01", detail: "MCU seeded; more to curate", icon: "◉" },
  { label: "Watch progress", value: "0%", detail: "Your journey starts here", icon: "▷" },
  { label: "Verified claims", value: "36", detail: "Title inclusion / grouping claims", icon: "✦" },
];

const shelves = [
  { eyebrow: "THE INFINITY SAGA", title: "Where it all began", years: "2008 — 2019", count: "21 FILMS", accent: "red" },
  { eyebrow: "THE MULTIVERSE SAGA", title: "Reality is only the beginning", years: "2021 — 2027", count: "15 FILMS", accent: "violet" },
  { eyebrow: "BEYOND THE MCU", title: "Every universe. Every adaptation.", years: "1939 — PRESENT", count: "TO BE CURATED", accent: "blue" },
];

const quickLinks = [
  ["01", "Marvel Library", "Browse every screen adaptation"],
  ["02", "Multiverse Explorer", "Universes, continuities & realities"],
  ["03", "People & Characters", "Cast credits and character appearances"],
  ["04", "My Watchlist", "Your next cinematic journey"],
  ["05", "Timeline Explorer", "Release order vs story chronology"],
  ["06", "Research Desk", "Sources, verification and data quality"],
];

export default function Home() {
  return (
    <main className="archive-shell">
      <aside className="sidebar">
        <div className="brand-lockup">
          <div className="brand-mark">M</div>
          <div><strong>MARVEL</strong><span>MULTIVERSE ARCHIVE</span></div>
        </div>
        <div className="side-caption">ARCHIVE NAVIGATION</div>
        <nav className="side-nav">
          <a className="active" href="#"><span>⌂</span> Overview</a>
          <a href="#library"><span>▤</span> Marvel Library</a>
          <a href="#universes"><span>◎</span> Universes & timelines</a>
          <a href="#people"><span>♙</span> People & characters</a>
          <a href="#watch"><span>▷</span> My watchlist</a>
          <a href="#research"><span>⌕</span> Research desk</a>
        </nav>
        <div className="sidebar-bottom">
          <div className="status-dot" />
          <div><b>ARCHIVE STATUS</b><small>Foundation initialized</small></div>
        </div>
      </aside>

      <section className="main-area">
        <header className="topbar">
          <div className="breadcrumb">MARVEL MULTIVERSE <span>/</span> OVERVIEW</div>
          <div className="topbar-right"><span className="private-pill">PRIVATE ARCHIVE</span><div className="avatar">NJ</div></div>
        </header>

        <div className="content">
          <section className="hero">
            <div className="hero-grid" />
            <div className="hero-copy">
              <div className="eyebrow"><i /> YOUR PERSONAL MARVEL DATABASE</div>
              <h1>One archive.<br/><em>Infinite</em> stories.</h1>
              <p>A living encyclopedia of Marvel screen adaptations — from cinematic universes and alternate realities to the characters, creators and stories that connect them.</p>
              <div className="hero-actions"><a className="primary-button" href="#library">Explore the archive <span>↗</span></a><a className="text-button" href="#research">How this archive works</a></div>
            </div>
            <div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" />
            <div className="hero-stamp"><span>EARTH</span><b>616</b><small>THE ARCHIVE BEGINS</small></div>
            <div className="hero-foot"><span>EST. 2026</span><span>CLASSIFIED MULTIVERSE RECORDS</span><span>01 — 06</span></div>
          </section>

          <section className="stats-grid" aria-label="Archive statistics">
            {highlights.map((item) => <article className="stat-card" key={item.label}><div className="stat-top"><span>{item.label}</span><b>{item.icon}</b></div><strong>{item.value}</strong><small>{item.detail}</small></article>)}
          </section>

          <section className="section-block" id="library">
            <div className="section-heading"><div><div className="eyebrow">THE COLLECTION</div><h2>Explore the <em>multiverse</em></h2></div><span className="section-index">01 / 03</span></div>
            <div className="saga-grid">
              {shelves.map((shelf) => <article className={`saga-card ${shelf.accent}`} key={shelf.title}><div className="saga-no">{shelf.count}</div><div className="saga-content"><small>{shelf.eyebrow}</small><h3>{shelf.title}</h3><p>{shelf.years}</p></div><span className="saga-arrow">↗</span></article>)}
            </div>
          </section>

          <section className="section-block" id="universes">
            <div className="section-heading"><div><div className="eyebrow">YOUR CONTROL ROOM</div><h2>Navigate your <em>archive</em></h2></div><span className="section-index">02 / 03</span></div>
            <div className="quick-grid">{quickLinks.map(([number, title, description]) => <a className="quick-card" href="#" key={number}><span>{number}</span><div><b>{title}</b><small>{description}</small></div><i>↗</i></a>)}</div>
          </section>

          <section className="research-note" id="research">
            <div className="research-symbol">✦</div><div><div className="eyebrow">A NOTE ON ACCURACY</div><h3>Canon is a claim. Evidence is the record.</h3><p>Continuity, release dates and cast credits can be disputed or revised. This archive records sources, verification status and confidence instead of silently treating every fan interpretation as fact.</p></div>
          </section>
          <footer><span>MARVEL MULTIVERSE ARCHIVE</span><span>PERSONAL PROJECT · NOT AFFILIATED WITH MARVEL OR DISNEY</span><span>BUILD 0.1.0</span></footer>
        </div>
      </section>
    </main>
  );
}
