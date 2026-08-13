import { Link } from "react-router";
import { useEffect, useRef, useState } from "react";

const NAV_LINKS = [
  { label: "Web", to: "/web" },
  { label: "Typesetting", to: "/typesetter" },
  { label: "Video", to: "/video-editing" },
  { label: "Soon", to: "/coming-soon" },
];

const services = [
  {
    code: "01",
    title: "Web Development",
    description:
      "A running archive of the web products I've built — full-stack, from database to interface.",
    meta: "Laravel · React · Full-Stack",
    path: "/web",
    featured: true,
    icon: (
      <path d="M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7Z M4 9h16 M8 6.5h.01 M11 6.5h.01" />
    ),
  },
  {
    code: "02",
    title: "Manga Typesetting",
    description:
      "Cleaning raws and re-lettering pages — turning original Japanese text into clean English or Indonesian releases.",
    meta: "Clean & Letter",
    path: "/typesetter",
    icon: <path d="M4 5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-6l-4 4v-4H6a2 2 0 0 1-2-2V5Z M8 8h8 M8 11.5h5" />,
  },
  {
    code: "03",
    title: "Video Editing",
    description:
      "Personal edits and hobby projects, plus the occasional video I'm asked to cut for my faculty.",
    meta: "Hobby",
    path: "/video-editing",
    icon: <path d="M4 6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6Z M16 9l4-2.5v11L16 15" />,
  },
  {
    code: "＋",
    title: "Coming Soon",
    description: "A new discipline is currently on the drafting table.",
    meta: "In progress",
    path: "/coming-soon",
    muted: true,
    icon: <path d="M12 8v4l3 2 M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z" />,
  },
];

/** Lightweight scroll-reveal — no animation library, plain IntersectionObserver. */
function useReveal() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (typeof window !== "undefined" && "IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
          }
        },
        { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
      );
      observer.observe(node);
      return () => observer.disconnect();
    }
    setVisible(true);
  }, []);

  return [ref, visible];
}

function Reveal({ as: Tag = "div", delay = 0, className = "", children, ...rest }) {
  const [ref, visible] = useReveal();
  return (
    <Tag
      ref={ref}
      className={`ahs-reveal ${visible ? "ahs-reveal-in" : ""} ${className}`}
      style={{ transitionDelay: visible ? `${delay}ms` : "0ms" }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <main className="ahs-root relative min-h-screen overflow-x-hidden bg-[#F5FAFF] text-[#0B2545]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap');

        .ahs-root { font-family: 'Inter', ui-sans-serif, system-ui, sans-serif; }
        .ahs-display { font-family: 'Space Grotesk', ui-sans-serif, system-ui, sans-serif; }
        .ahs-mono { font-family: 'IBM Plex Mono', ui-monospace, SFMono-Regular, monospace; }

        /* Faint blueprint grid, cheap CSS gradient — no image assets */
        .ahs-blueprint-bg {
          background-image:
            linear-gradient(rgba(11,79,158,0.05) 1px, transparent 1px),
            linear-gradient(to right, rgba(11,79,158,0.05) 1px, transparent 1px);
          background-size: 32px 32px;
          background-position: -1px -1px;
        }
        .ahs-blueprint-grid {
          background-image:
            linear-gradient(rgba(255,255,255,0.10) 1px, transparent 1px),
            linear-gradient(to right, rgba(255,255,255,0.10) 1px, transparent 1px);
          background-size: 22px 22px;
        }

        .ahs-ruler {
          background-image: repeating-linear-gradient(
            to right,
            rgba(11,37,69,0.25) 0px, rgba(11,37,69,0.25) 1px, transparent 1px, transparent 8px
          );
        }
        .ahs-ruler-major {
          background-image: repeating-linear-gradient(
            to right,
            rgba(11,37,69,0.45) 0px, rgba(11,37,69,0.45) 1.5px, transparent 1.5px, transparent 40px
          );
        }

        .ahs-corner { opacity: 0; transition: opacity .35s ease; }
        .ahs-card:hover .ahs-corner, .ahs-card:focus-visible .ahs-corner { opacity: 1; }

        /* Scroll-triggered reveal: cheap opacity/transform transition, observed once */
        .ahs-reveal { opacity: 0; transform: translateY(16px); transition: opacity .7s cubic-bezier(.16,1,.3,1), transform .7s cubic-bezier(.16,1,.3,1); }
        .ahs-reveal-in { opacity: 1; transform: translateY(0); }

        @media (prefers-reduced-motion: reduce) {
          .ahs-reveal { opacity: 1; transform: none; transition: none; }
        }

        @media (prefers-reduced-motion: no-preference) {
          .ahs-blink { animation: ahsBlink 2.2s ease-in-out infinite; }
          .ahs-cursor { animation: ahsCursor 6s ease-in-out infinite alternate; }
          .ahs-float { animation: ahsFloat 5s ease-in-out infinite; }
          .ahs-menu-enter { animation: ahsMenuIn .28s cubic-bezier(.16,1,.3,1) forwards; }

          .ahs-card { transition: transform .4s cubic-bezier(.16,1,.3,1), box-shadow .4s ease, border-color .3s ease; }
          .ahs-card:hover { transform: translateY(-4px); box-shadow: 0 18px 40px -20px rgba(11,79,158,0.35); }

          .ahs-cta { transition: transform .3s cubic-bezier(.16,1,.3,1), box-shadow .3s ease; }
          .ahs-cta:hover { transform: translateY(-2px); box-shadow: 0 16px 34px -12px rgba(30,111,234,0.55); }
        }

        @keyframes ahsBlink { 0%, 100% { opacity: 1; } 50% { opacity: .3; } }
        @keyframes ahsCursor { from { left: 3%; } to { left: 94%; } }
        @keyframes ahsFloat { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }
        @keyframes ahsMenuIn { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>

      {/* Ambient blueprint backdrop, whole page */}
      <div className="ahs-blueprint-bg pointer-events-none absolute inset-0 -z-10" />
      <div className="pointer-events-none absolute -top-40 right-[-10%] -z-10 h-[420px] w-[420px] rounded-full bg-[#1E6FEA]/10 blur-3xl sm:h-[560px] sm:w-[560px]" />
      <div className="pointer-events-none absolute top-[60%] left-[-15%] -z-10 h-[360px] w-[360px] rounded-full bg-[#FF7A45]/8 blur-3xl" />

      <div className="relative mx-auto flex min-h-screen max-w-6xl flex-col px-5 py-6 sm:px-8 sm:py-8 md:px-10">
        {/* Header */}
        <header className="ahs-reveal ahs-reveal-in sticky top-3 z-30 flex items-center justify-between gap-4 rounded-full border border-[#0B2545]/8 bg-white/75 px-4 py-2.5 shadow-[0_8px_30px_-18px_rgba(11,37,69,0.25)] backdrop-blur-md sm:px-5">
          <Link to="/" className="ahs-display text-lg font-bold tracking-tight">
            Adam <span className="text-[#1E6FEA]">HS</span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                className="rounded-full px-4 py-1.5 text-sm font-medium text-[#0B2545]/70 transition-colors hover:bg-[#1E6FEA]/10 hover:text-[#1E6FEA] focus-visible:bg-[#1E6FEA]/10 focus-visible:text-[#1E6FEA] focus-visible:outline-none"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <span className="ahs-mono hidden items-center gap-2 text-[11px] tracking-[0.2em] text-[#4A6280] lg:flex">
              <span className="ahs-blink h-1.5 w-1.5 rounded-full bg-[#1E6FEA]" />
              PORTFOLIO — 2026
            </span>

            <button
              type="button"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#0B2545]/10 text-[#0B2545] transition-colors hover:bg-[#1E6FEA]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E6FEA]/40 md:hidden"
            >
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                {menuOpen ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
              </svg>
            </button>
          </div>
        </header>

        {/* Mobile nav panel */}
        {menuOpen && (
          <nav className="ahs-menu-enter absolute left-5 right-5 top-[76px] z-20 flex flex-col overflow-hidden rounded-2xl border border-[#0B2545]/8 bg-white/95 p-2 shadow-[0_20px_50px_-20px_rgba(11,37,69,0.35)] backdrop-blur-md md:hidden">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                onClick={() => setMenuOpen(false)}
                className="rounded-xl px-4 py-3 text-sm font-medium text-[#0B2545]/80 transition-colors hover:bg-[#1E6FEA]/10 hover:text-[#1E6FEA]"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        )}

        {/* Hero */}
        <section className="grid flex-1 items-center gap-10 py-12 sm:py-16 md:grid-cols-2 md:gap-8 md:py-20">
          <div>
            <Reveal as="p" className="ahs-mono mb-5 text-[11px] font-medium tracking-[0.3em] text-[#1E6FEA] uppercase">
              Personal Portfolio — Jakarta, ID
            </Reveal>

            <Reveal
              as="h1"
              delay={80}
              className="ahs-display text-[13vw] font-bold leading-[1.03] tracking-tight sm:text-5xl md:text-6xl"
            >
              From blueprint
              <br />
              to{" "}
              <span className="bg-gradient-to-r from-[#1E6FEA] to-[#0B4F9E] bg-clip-text text-transparent">
                build.
              </span>
            </Reveal>

            <Reveal
              as="p"
              delay={160}
              className="mt-6 max-w-md text-base leading-7 text-[#4A6280] md:text-lg"
            >
              I build web apps, clean and letter manga translations, and edit
              video on the side — here's a look at what I've made.
            </Reveal>

            <Reveal
              delay={240}
              className="mt-8 flex flex-wrap items-center gap-4"
            >
              <a
                href="#work"
                className="ahs-cta rounded-full bg-gradient-to-r from-[#1E6FEA] to-[#0B4F9E] px-6 py-3 text-sm font-semibold text-white shadow-[0_10px_30px_-10px_rgba(30,111,234,0.55)]"
              >
                Explore the work
              </a>
              <span className="ahs-mono text-xs tracking-[0.15em] text-[#4A6280]">
                3 crafts, 1 attention to detail
              </span>
            </Reveal>
          </div>

          {/* Blueprint illustration panel */}
          <Reveal delay={160} className="relative">
            <div className="ahs-blueprint-grid relative rounded-3xl bg-gradient-to-br from-[#1E6FEA] to-[#0B4F9E] p-5 shadow-[0_30px_60px_-25px_rgba(11,79,158,0.5)] sm:p-8">
              <svg viewBox="0 0 400 300" className="w-full" fill="none" stroke="#DCEEFF" strokeWidth="1.4">
                <rect x="20" y="20" width="360" height="240" rx="10" />
                <line x1="20" y1="52" x2="380" y2="52" />
                <circle cx="38" cy="36" r="3.5" />
                <circle cx="50" cy="36" r="3.5" />
                <circle cx="62" cy="36" r="3.5" />
                <rect x="90" y="30" width="180" height="12" rx="6" strokeDasharray="2 3" />
                <rect x="40" y="68" width="340" height="70" rx="6" strokeDasharray="3 4" />
                <rect x="40" y="150" width="160" height="90" rx="6" />
                <rect x="212" y="150" width="168" height="42" rx="6" />
                <rect x="212" y="198" width="168" height="42" rx="6" />
                <line x1="20" y1="276" x2="380" y2="276" strokeWidth="1" />
                <line x1="20" y1="270" x2="20" y2="282" strokeWidth="1" />
                <line x1="380" y1="270" x2="380" y2="282" strokeWidth="1" />
                <text x="170" y="292" fill="#9FCBFF" stroke="none" fontSize="10" fontFamily="IBM Plex Mono, monospace">
                  1280 × 800
                </text>
              </svg>

              {["-left-2 -top-2", "-right-2 -top-2", "-left-2 -bottom-2", "-right-2 -bottom-2"].map((pos) => (
                <span
                  key={pos}
                  className={`ahs-mono absolute ${pos} flex h-4 w-4 items-center justify-center text-[10px] text-[#9FCBFF]/70`}
                >
                  +
                </span>
              ))}
            </div>

            <div className="ahs-float absolute -left-3 top-8 hidden rounded-lg border border-[#0B2545]/10 bg-white px-3 py-2 shadow-md sm:block">
              <p className="ahs-mono text-[10px] tracking-[0.1em] text-[#1E6FEA]">A4 · PRINT</p>
              <p className="text-xs font-medium text-[#0B2545]">Editorial layout</p>
            </div>
            <div
              className="ahs-float absolute -bottom-5 right-3 hidden rounded-lg border border-[#0B2545]/10 bg-white px-3 py-2 shadow-md sm:block"
              style={{ animationDelay: "1.2s" }}
            >
              <p className="ahs-mono text-[10px] tracking-[0.1em] text-[#FF7A45]">24FPS · VIDEO</p>
              <p className="text-xs font-medium text-[#0B2545]">Motion &amp; sound</p>
            </div>
          </Reveal>
        </section>

        {/* Ruler divider */}
        <Reveal as="div" id="work" className="relative scroll-mt-24 pt-2">
          <div className="ahs-ruler ahs-ruler-major relative h-4 w-full">
            <span className="ahs-cursor ahs-mono absolute -top-5 -translate-x-1/2 text-[10px] text-[#1E6FEA]">
              ↓
            </span>
          </div>
          <p className="ahs-mono mt-2 text-[10px] tracking-[0.2em] text-[#4A6280]">SCALE 1:1 — SELECTED WORK</p>
        </Reveal>

        {/* Services — responsive bento */}
        <section className="mt-8 grid gap-4 pb-16 sm:grid-cols-2 sm:pb-20 lg:grid-cols-3 lg:grid-rows-2">
          {services.map((item, i) => (
            <Reveal
              key={item.code}
              delay={i * 80}
              className={`${item.featured ? "lg:col-span-1 lg:row-span-2" : ""} ${
                item.code === "＋" ? "sm:col-span-2 lg:col-span-2 lg:row-auto" : ""
              }`}
            >
              <Link
                to={item.path}
                className={`ahs-card group relative flex h-full flex-col overflow-hidden rounded-2xl border p-6 md:p-7 ${
                  item.muted ? "border-[#0B2545]/8 bg-white/60" : "border-[#0B2545]/8 bg-white"
                }`}
              >
                <span
                  className={`ahs-corner absolute right-4 top-4 h-3 w-3 border-r border-t ${
                    item.featured ? "border-[#FF7A45]" : "border-[#1E6FEA]"
                  }`}
                />
                <span
                  className={`ahs-corner absolute left-4 bottom-4 h-3 w-3 border-l border-b ${
                    item.featured ? "border-[#FF7A45]" : "border-[#1E6FEA]"
                  }`}
                />

                <div className="flex h-full flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between">
                      <span
                        className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                          item.featured ? "bg-[#FF7A45]/10 text-[#FF7A45]" : "bg-[#1E6FEA]/10 text-[#1E6FEA]"
                        }`}
                      >
                        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                          {item.icon}
                        </svg>
                      </span>
                      <span className="ahs-mono text-[10px] tracking-[0.15em] text-[#9AAFC4]">{item.code}</span>
                    </div>

                    <h2 className="ahs-display mt-5 text-xl font-semibold tracking-tight md:text-2xl">
                      {item.title}
                    </h2>
                    <p className="mt-2 max-w-sm text-sm leading-6 text-[#4A6280]">{item.description}</p>
                    <p className="ahs-mono mt-4 text-[10px] tracking-[0.15em] text-[#9AAFC4] uppercase">{item.meta}</p>
                  </div>

                  <div
                    className={`mt-8 flex items-center gap-2 text-sm font-medium transition-all duration-500 group-hover:gap-4 ${
                      item.featured ? "text-[#FF7A45]" : "text-[#1E6FEA]"
                    }`}
                  >
                    <span>{item.muted ? "Notify me" : "View craft"}</span>
                    <span>→</span>
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </section>

        {/* Footer */}
        <footer className="flex flex-col gap-2 border-t border-[#0B2545]/10 py-6 text-xs text-[#4A6280] sm:flex-row sm:items-center sm:justify-between">
          <span className="ahs-mono">© 2026 Adam HS</span>
          <span className="ahs-mono">Web Developer · Manga Editor · Video Editor</span>
        </footer>
      </div>
    </main>
  );
}