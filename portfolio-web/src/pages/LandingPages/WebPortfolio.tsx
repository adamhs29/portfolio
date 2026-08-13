import { Link } from "react-router";
import { useEffect, useRef, useState } from "react";

const NAV_LINKS = [
  { label: "About", href: "#about" },
  { label: "Projects", href: "#projects" },
  { label: "Skills", href: "#skills" },
  { label: "Contact", href: "#contact" },
];

const projects = [
  {
    number: "01",
    category: "DIGITAL SYSTEM",
    title: "e-Letter",
    description:
      "Digital correspondence management system designed to streamline the creation, approval, tracking, and distribution of official letters.",
    stack: ["Laravel", "Blade", "Tailwind CSS"],
  },
  {
    number: "02",
    category: "CONFERENCE WEBSITE",
    title: "ICPMGET",
    description:
      "Conference website developed to present event information, speakers, important dates, registration, and publication-related information.",
    stack: ["Laravel", "Blade", "Tailwind CSS"],
  },
];

const skills = ["Laravel", "PHP", "Blade", "Tailwind CSS", "MySQL", "REST API", "Git", "Docker"];

const services = [
  {
    number: "01",
    title: "Web Development",
    description:
      "Building responsive and functional websites tailored to specific business or organizational needs.",
  },
  {
    number: "02",
    title: "Web Application",
    description:
      "Developing custom web-based systems for internal operations, administration, and digital workflows.",
  },
  {
    number: "03",
    title: "System Development",
    description:
      "Turning manual processes into structured digital systems that are easier to manage and maintain.",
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
        { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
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

export default function WebPortfolio() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <main className="ahs-root relative min-h-screen overflow-x-hidden bg-[#F5FAFF] text-[#0B2545]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap');

        .ahs-root { font-family: 'Inter', ui-sans-serif, system-ui, sans-serif; }
        .ahs-display { font-family: 'Space Grotesk', ui-sans-serif, system-ui, sans-serif; }
        .ahs-mono { font-family: 'IBM Plex Mono', ui-monospace, SFMono-Regular, monospace; }

        .ahs-blueprint-bg {
          background-image:
            linear-gradient(rgba(11,79,158,0.05) 1px, transparent 1px),
            linear-gradient(to right, rgba(11,79,158,0.05) 1px, transparent 1px);
          background-size: 32px 32px;
          background-position: -1px -1px;
        }

        .ahs-reveal { opacity: 0; transform: translateY(16px); transition: opacity .7s cubic-bezier(.16,1,.3,1), transform .7s cubic-bezier(.16,1,.3,1); }
        .ahs-reveal-in { opacity: 1; transform: translateY(0); }

        @media (prefers-reduced-motion: reduce) {
          .ahs-reveal { opacity: 1; transform: none; transition: none; }
        }

        @media (prefers-reduced-motion: no-preference) {
          .ahs-menu-enter { animation: ahsMenuIn .28s cubic-bezier(.16,1,.3,1) forwards; }

          .ahs-project { transition: transform .4s cubic-bezier(.16,1,.3,1), box-shadow .4s ease, border-color .3s ease; }
          .ahs-project:hover { transform: translateY(-3px); box-shadow: 0 20px 44px -22px rgba(11,79,158,0.32); }

          .ahs-service { transition: background-color .3s ease, transform .3s ease; }
          .ahs-service:hover { transform: translateY(-2px); }

          .ahs-cta { transition: transform .3s cubic-bezier(.16,1,.3,1), box-shadow .3s ease; }
          .ahs-cta:hover { transform: translateY(-2px); box-shadow: 0 16px 34px -12px rgba(30,111,234,0.5); }

          .ahs-blink { animation: ahsBlink 2.4s ease-in-out infinite; }
        }

        @keyframes ahsMenuIn { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes ahsBlink { 0%, 100% { opacity: 1; } 50% { opacity: .3; } }
      `}</style>

      {/* Ambient backdrop */}
      <div className="ahs-blueprint-bg pointer-events-none fixed inset-0 -z-10" />
      <div className="pointer-events-none fixed -top-32 right-[-10%] -z-10 h-[420px] w-[420px] rounded-full bg-[#1E6FEA]/10 blur-3xl sm:h-[520px] sm:w-[520px]" />
      <div className="pointer-events-none fixed bottom-[-10%] left-[-15%] -z-10 h-[360px] w-[360px] rounded-full bg-[#FF7A45]/8 blur-3xl" />

      <div className="relative">
        {/* Navbar */}
        <header className="sticky top-0 z-50 border-b border-[#0B2545]/8 bg-[#F5FAFF]/85 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8 md:px-10">
            <Link to="/" className="ahs-display text-sm font-bold tracking-[0.15em] uppercase">
              Adam <span className="text-[#1E6FEA]">HS</span>
            </Link>

            <nav className="hidden items-center gap-8 text-xs font-medium tracking-[0.1em] text-[#4A6280] uppercase md:flex">
              {NAV_LINKS.map((item) => (
                <a key={item.label} href={item.href} className="transition-colors hover:text-[#1E6FEA]">
                  {item.label}
                </a>
              ))}
            </nav>

            <div className="flex items-center gap-3">
              <Link
                to="/"
                className="hidden text-xs font-medium text-[#4A6280] transition-colors hover:text-[#1E6FEA] sm:inline-block"
              >
                ← Portfolio
              </Link>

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
          </div>

          {menuOpen && (
            <nav className="ahs-menu-enter flex flex-col gap-1 border-t border-[#0B2545]/8 bg-white/95 px-5 py-3 backdrop-blur-md md:hidden">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-xl px-3 py-2.5 text-sm font-medium text-[#0B2545]/80 transition-colors hover:bg-[#1E6FEA]/10 hover:text-[#1E6FEA]"
                >
                  {item.label}
                </a>
              ))}
              <Link
                to="/"
                onClick={() => setMenuOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-medium text-[#1E6FEA]"
              >
                ← Back to Portfolio
              </Link>
            </nav>
          )}
        </header>

        {/* Hero */}
        <section className="mx-auto flex min-h-[85vh] max-w-6xl items-center px-5 py-16 sm:px-8 sm:py-20 md:px-10">
          <div className="max-w-5xl">
            <Reveal
              as="p"
              className="ahs-mono mb-6 flex items-center gap-2 text-xs font-medium tracking-[0.3em] text-[#1E6FEA] uppercase"
            >
              <span className="ahs-blink h-1.5 w-1.5 rounded-full bg-[#1E6FEA]" />
              Web Developer
            </Reveal>

            <Reveal
              as="h1"
              delay={80}
              className="ahs-display text-5xl font-bold leading-[0.95] tracking-tight sm:text-7xl md:text-8xl"
            >
              I build
              <br />
              <span className="bg-gradient-to-r from-[#1E6FEA] to-[#0B4F9E] bg-clip-text text-transparent">
                digital systems.
              </span>
            </Reveal>

            <Reveal as="p" delay={160} className="mt-8 max-w-2xl text-base leading-7 text-[#4A6280] md:text-lg">
              I develop web applications and digital systems that help
              organizations simplify workflows, manage information, and
              create better digital experiences.
            </Reveal>

            <Reveal delay={240} className="mt-9 flex flex-wrap gap-3">
              <a
                href="#projects"
                className="ahs-cta rounded-full bg-gradient-to-r from-[#1E6FEA] to-[#0B4F9E] px-6 py-3 text-sm font-semibold text-white shadow-[0_10px_30px_-10px_rgba(30,111,234,0.5)]"
              >
                View Projects
              </a>
              <a
                href="#contact"
                className="rounded-full border border-[#0B2545]/15 px-6 py-3 text-sm font-medium text-[#0B2545] transition-all duration-300 hover:border-[#1E6FEA]/40 hover:bg-[#1E6FEA]/5"
              >
                Let's Work Together
              </a>
            </Reveal>
          </div>
        </section>

        {/* About */}
        <section id="about" className="border-t border-[#0B2545]/8">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 py-20 sm:px-8 md:grid-cols-[1fr_2fr] md:px-10 md:py-28">
            <Reveal>
              <p className="ahs-mono text-xs font-medium tracking-[0.3em] text-[#9AAFC4] uppercase">01 / About</p>
            </Reveal>

            <Reveal delay={80}>
              <h2 className="ahs-display max-w-3xl text-3xl font-semibold leading-tight tracking-tight md:text-5xl">
                Building useful things with code, one system at a time.
              </h2>

              <div className="mt-8 max-w-2xl space-y-5 text-sm leading-7 text-[#4A6280] md:text-base">
                <p>
                  I am a web developer focused on building practical, reliable, and user-friendly digital systems.
                </p>
                <p>
                  My experience includes developing web-based applications, administrative systems, and
                  organizational websites using Laravel, Blade, Tailwind CSS, and MySQL.
                </p>
                <p>
                  I enjoy transforming manual processes into structured digital workflows that make everyday work
                  more efficient.
                </p>
              </div>
            </Reveal>
          </div>
        </section>

        {/* What I Build */}
        <section className="border-t border-[#0B2545]/8">
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 md:px-10 md:py-28">
            <Reveal className="mb-12">
              <p className="ahs-mono text-xs font-medium tracking-[0.3em] text-[#9AAFC4] uppercase">
                02 / What I Build
              </p>
              <h2 className="ahs-display mt-5 text-3xl font-semibold tracking-tight md:text-5xl">
                From idea to working system.
              </h2>
            </Reveal>

            <Reveal
              delay={100}
              className="grid gap-px overflow-hidden rounded-2xl border border-[#0B2545]/10 bg-[#0B2545]/8 sm:grid-cols-3"
            >
              {services.map((service) => (
                <div key={service.number} className="ahs-service bg-white p-7 hover:bg-[#EAF5FF] md:p-8">
                  <span className="ahs-mono text-xs text-[#9AAFC4]">{service.number}</span>
                  <h3 className="ahs-display mt-10 text-xl font-semibold">{service.title}</h3>
                  <p className="mt-4 text-sm leading-6 text-[#4A6280]">{service.description}</p>
                </div>
              ))}
            </Reveal>
          </div>
        </section>

        {/* Projects */}
        <section id="projects" className="border-t border-[#0B2545]/8">
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 md:px-10 md:py-28">
            <Reveal className="mb-12">
              <p className="ahs-mono text-xs font-medium tracking-[0.3em] text-[#9AAFC4] uppercase">
                03 / Selected Projects
              </p>
              <h2 className="ahs-display mt-5 text-3xl font-semibold tracking-tight md:text-5xl">Selected work.</h2>
            </Reveal>

            <div className="space-y-5">
              {projects.map((project, i) => (
                <Reveal key={project.number} delay={i * 100}>
                  <article className="ahs-project group rounded-2xl border border-[#0B2545]/10 bg-white p-6 md:p-10">
                    <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
                      <div className="max-w-3xl">
                        <div className="flex items-center gap-4">
                          <span className="ahs-mono text-xs text-[#9AAFC4]">{project.number}</span>
                          <span className="ahs-mono text-xs tracking-[0.2em] text-[#1E6FEA] uppercase">
                            {project.category}
                          </span>
                        </div>

                        <h3 className="ahs-display mt-5 text-3xl font-semibold tracking-tight md:text-5xl">
                          {project.title}
                        </h3>

                        <p className="mt-5 max-w-2xl text-sm leading-7 text-[#4A6280] md:text-base">
                          {project.description}
                        </p>

                        <div className="mt-6 flex flex-wrap gap-2">
                          {project.stack.map((technology) => (
                            <span
                              key={technology}
                              className="ahs-mono rounded-full border border-[#1E6FEA]/20 bg-[#1E6FEA]/5 px-3 py-1.5 text-xs text-[#1E6FEA]"
                            >
                              {technology}
                            </span>
                          ))}
                        </div>
                      </div>

                      <span className="flex items-center gap-2 text-sm font-medium text-[#4A6280] transition-all duration-500 group-hover:gap-3 group-hover:text-[#1E6FEA]">
                        View Project <span>→</span>
                      </span>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Skills */}
        <section id="skills" className="border-t border-[#0B2545]/8">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 py-20 sm:px-8 md:grid-cols-[1fr_2fr] md:px-10 md:py-28">
            <Reveal>
              <p className="ahs-mono text-xs font-medium tracking-[0.3em] text-[#9AAFC4] uppercase">04 / Skills</p>
              <h2 className="ahs-display mt-5 text-3xl font-semibold tracking-tight md:text-5xl">
                Tools I work with.
              </h2>
            </Reveal>

            <Reveal delay={100} className="flex flex-wrap content-start gap-3">
              {skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full border border-[#0B2545]/10 bg-white px-5 py-3 text-sm text-[#4A6280] transition-colors hover:border-[#1E6FEA]/40 hover:text-[#1E6FEA]"
                >
                  {skill}
                </span>
              ))}
            </Reveal>
          </div>
        </section>

        {/* Experience */}
        <section className="border-t border-[#0B2545]/8">
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 md:px-10 md:py-28">
            <Reveal>
              <p className="ahs-mono text-xs font-medium tracking-[0.3em] text-[#9AAFC4] uppercase">
                05 / Experience
              </p>
            </Reveal>

            <Reveal
              delay={100}
              className="mt-12 grid gap-6 border-t border-[#0B2545]/8 pt-8 md:grid-cols-[180px_1fr]"
            >
              <div className="ahs-mono text-sm text-[#9AAFC4]">2024 — Present</div>

              <div>
                <h3 className="ahs-display text-2xl font-semibold">Web Developer / ICT</h3>
                <p className="mt-2 text-sm text-[#4A6280]">Professional Experience</p>
                <p className="mt-6 max-w-2xl text-sm leading-7 text-[#4A6280]">
                  Developing and maintaining web-based systems, supporting digital infrastructure, and creating
                  solutions for organizational needs.
                </p>
              </div>
            </Reveal>
          </div>
        </section>

        {/* CV CTA */}
        <section className="border-t border-[#0B2545]/8">
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 md:px-10 md:py-28">
            <Reveal className="rounded-3xl border border-[#0B2545]/10 bg-gradient-to-br from-[#1E6FEA] to-[#0B4F9E] p-8 text-white md:p-14">
              <p className="ahs-mono text-xs font-medium tracking-[0.3em] text-white/70 uppercase">06 / Resume</p>

              <div className="mt-8 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
                <div>
                  <h2 className="ahs-display text-3xl font-semibold tracking-tight md:text-5xl">
                    Want to know more?
                  </h2>
                  <p className="mt-5 max-w-xl text-sm leading-7 text-white/80">
                    Download my CV to learn more about my professional experience, skills, and background.
                  </p>
                </div>

                <a
                  href="/cv.pdf"
                  target="_blank"
                  rel="noreferrer"
                  className="ahs-cta inline-flex w-fit rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#0B4F9E] shadow-[0_10px_30px_-10px_rgba(11,37,69,0.4)]"
                >
                  Download CV ↗
                </a>
              </div>
            </Reveal>
          </div>
        </section>

        {/* Contact */}
        <section id="contact" className="border-t border-[#0B2545]/8">
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 md:px-10 md:py-28">
            <Reveal>
              <p className="ahs-mono text-xs font-medium tracking-[0.3em] text-[#9AAFC4] uppercase">07 / Contact</p>

              <h2 className="ahs-display mt-6 max-w-4xl text-4xl font-semibold leading-tight tracking-tight md:text-7xl">
                Have a project
                <br />
                <span className="text-[#9AAFC4]">in mind?</span>
              </h2>

              <p className="mt-8 max-w-xl text-sm leading-7 text-[#4A6280] md:text-base">
                Whether you are looking for a developer, need a custom web application, or want to discuss a
                freelance project, feel free to get in touch.
              </p>

              <a
                href="mailto:adam.harnando.s@gmail.com"
                className="mt-10 inline-block text-lg text-[#1E6FEA] underline decoration-[#1E6FEA]/30 underline-offset-8 transition-colors hover:decoration-[#1E6FEA] md:text-2xl"
              >
                adam.harnando.s@gmail.com
              </a>
            </Reveal>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-[#0B2545]/8">
          <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-8 text-xs text-[#9AAFC4] sm:px-8 md:flex-row md:items-center md:justify-between md:px-10">
            <span className="ahs-mono">© 2026 Adam HS</span>

            <div className="flex gap-6">
              <a href="#" className="transition-colors hover:text-[#1E6FEA]">
                GitHub
              </a>
              <a href="#" className="transition-colors hover:text-[#1E6FEA]">
                LinkedIn
              </a>
              <a href="#" className="transition-colors hover:text-[#1E6FEA]">
                Instagram
              </a>
            </div>
          </div>
        </footer>
      </div>
    </main>
  );
}