import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import ClusterField from "./ClusterField";
import { useMagnetic } from "../hooks/useMagnetic";
import { EASE, gsap, reduceMotion, scrollTo } from "../lib/motion";
import { heroHighlights, profile, specialistPortals } from "../data/content";

interface Props {
  ready: boolean;
}

export default function Hero({ ready }: Props) {
  const section = useRef<HTMLElement>(null);
  const plate = useRef<HTMLDivElement>(null);
  const iterRef = useRef<HTMLSpanElement>(null);
  const inertiaRef = useRef<HTMLSpanElement>(null);
  const stateRef = useRef<HTMLSpanElement>(null);
  const ctaRef = useMagnetic<HTMLAnchorElement>(0.2);

  const onStep = useCallback((iter: number, inertia: number, converged: boolean) => {
    if (iterRef.current) iterRef.current.textContent = String(iter).padStart(2, "0");
    if (inertiaRef.current) inertiaRef.current.textContent = iter ? inertia.toFixed(4) : "—";
    if (stateRef.current) stateRef.current.textContent = converged ? "converged" : iter ? "fitting" : "reseed";
  }, []);

  useLayoutEffect(() => {
    const root = section.current;
    if (!root || reduceMotion()) return;
    gsap.set(root.querySelectorAll(".line"), { yPercent: 110 });
    gsap.set(root.querySelectorAll("[data-intro]"), { opacity: 0, y: 14 });
    gsap.set(plate.current, { opacity: 0, clipPath: "inset(0 0 100% 0)" });
  }, []);

  useEffect(() => {
    const root = section.current;
    if (!root || !ready || reduceMotion()) return;
    const ctx = gsap.context(() => {
      gsap
        .timeline({ defaults: { ease: EASE } })
        .to(root.querySelectorAll(".line"), { yPercent: 0, duration: 1.15, stagger: 0.09 }, 0.05)
        .to(plate.current, { opacity: 1, clipPath: "inset(0 0 0% 0)", duration: 1.25 }, 0.15)
        .to(root.querySelectorAll("[data-intro]"), { opacity: 1, y: 0, duration: 0.95, stagger: 0.05 }, 0.3);
    }, root);
    return () => ctx.revert();
  }, [ready]);

  return (
    <section
      id="top"
      ref={section}
      className="relative flex min-h-[100svh] flex-col"
      style={{ padding: "clamp(5.25rem, 10.5vh, 7rem) var(--gutter) clamp(1.5rem, 3vh, 2.5rem)" }}
      data-bg="dark"
    >
      <div className="grid flex-1 gap-10 lg:grid-cols-12 lg:gap-10">
        {/* LEFT COLUMN — CRYSTAL-CLEAR FIRST-GLANCE HOOK & 3-PORTAL DOCK */}
        <div className="flex flex-col justify-between lg:col-span-6">
          <div className="pt-1">
            <span className="label flex items-center gap-2.5 opacity-85" data-intro>
              <i className="pulse inline-block h-1.5 w-1.5 rounded-full bg-accent" />
              {profile.role} — {profile.location}
            </span>

            <h1 className="display mt-5" style={{ fontSize: "clamp(3.2rem, 7.6vw, 7.8rem)" }}>
              <span className="mask">
                <span className="line">{profile.first}</span>
              </span>
              <span className="mask">
                <span className="line">
                  {profile.last}
                  <span className="text-accent">.</span>
                </span>
              </span>
            </h1>

            <p className="lead mt-5 max-w-[30ch] text-fg/90" data-intro>
              AI agents, open-source MCP tools &amp; 60fps media systems that hold in{" "}
              <span className="serif text-accent">production.</span>
            </p>

            {/* Instant 4-cell headline proof bar */}
            <dl className="mt-6 grid grid-cols-2 gap-px border border-line bg-[var(--line)] sm:grid-cols-4" data-intro>
              {heroHighlights.map((h) => (
                <div key={h.label} className="bg-[var(--bg)] px-3.5 py-2.5">
                  <dd className="num text-[1.15rem] font-medium leading-none tracking-[-0.03em] text-accent">
                    {h.value}
                  </dd>
                  <dt className="label mt-1.5 text-[0.6rem]! opacity-60">{h.label}</dt>
                </div>
              ))}
            </dl>

            {/* Primary CTAs + Portfolio PDF + CV */}
            <div className="mt-6 flex flex-wrap items-center gap-2.5" data-intro>
              <a
                ref={ctaRef}
                href="#portals"
                onClick={(e) => {
                  e.preventDefault();
                  scrollTo("#portals");
                }}
                className="cta label text-[0.72rem]!"
              >
                <span className="cta-dot" />
                3 Specialist Portals ↓
              </a>
              <a href={profile.portfolioPdfUrl} target="_blank" rel="noreferrer" className="btn-ghost label">
                Portfolio PDF <span aria-hidden="true">↗</span>
              </a>
              <a href={profile.cvUrl} target="_blank" rel="noreferrer" className="btn-ghost label">
                CV <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>

          {/* Direct 1-click launch dock to the 3 independent Vercel portals */}
          <div className="mt-7 border-t border-line pt-4" data-intro>
            <div className="label mb-2.5 flex items-center justify-between opacity-55">
              <span>Jump Directly to Dedicated Discipline Web</span>
              <span>3 Live Domains</span>
            </div>
            <div className="grid gap-2 sm:grid-cols-3">
              {specialistPortals.map((p) => (
                <a
                  key={p.id}
                  href={p.href}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-center justify-between border border-line bg-surface px-3 py-2.5 transition-colors hover:border-[var(--accent)]"
                >
                  <span className="min-w-0">
                    <span className="label block text-[0.6rem]! text-accent">{p.index} · {p.shortTag}</span>
                    <span className="mt-0.5 block truncate text-[0.82rem] font-medium">{p.shortTitle}</span>
                  </span>
                  <span className="label ml-2 shrink-0 opacity-50 transition-transform group-hover:translate-x-0.5 group-hover:text-accent group-hover:opacity-100">
                    ↗
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN — LIVE 60FPS TELEMETRY FIGURE PLATE */}
        <div className="flex flex-col lg:col-span-6">
          <div ref={plate} className="relative flex min-h-[340px] flex-1 flex-col border border-line sm:min-h-[420px]">
            <div className="label flex items-center justify-between border-b border-line px-4 py-3 opacity-80">
              <span>Fig. 01 — Live Telemetry Clustering (Hover to probe)</span>
              <span className="hidden sm:inline">K-Means · k = 4 · 60fps</span>
            </div>
            <div className="relative flex-1">
              <div className="absolute inset-3 sm:inset-5">
                <ClusterField className="block h-full w-full" onStep={onStep} />
              </div>
            </div>
            <div className="label grid grid-cols-3 border-t border-line text-[0.625rem]">
              <span className="border-r border-line px-4 py-3">
                <span className="opacity-50">Iter </span>
                <span ref={iterRef} className="num">
                  00
                </span>
              </span>
              <span className="border-r border-line px-4 py-3">
                <span className="opacity-50">Inertia </span>
                <span ref={inertiaRef} className="num">
                  —
                </span>
              </span>
              <span className="px-4 py-3 text-accent">
                <span ref={stateRef}>reseed</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
