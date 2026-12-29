import { useEffect, useState } from "react";
import { useReveal } from "../hooks/useReveal";
import { useMagnetic } from "../hooks/useMagnetic";
import { scrollTo } from "../lib/motion";
import { profile, specialistPortals } from "../data/content";

const LINKS = [
  { label: "LinkedIn", href: profile.linkedin, meta: "kimsang-silalahi-3a8b13308" },
  { label: "GitHub", href: profile.github, meta: "kim40404 · 5 npm/MCP CLIs" },
  { label: "Hugging Face", href: profile.huggingface, meta: "Kimsang766 · 2.1K+ DLs" },
  { label: "TikTok Studio", href: profile.tiktok, meta: "@fable6_ · ~860K+ views" },
];

function useLocalTime(timeZone: string) {
  const [time, setTime] = useState("");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", hour12: false });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = window.setInterval(tick, 15_000);
    return () => window.clearInterval(id);
  }, [timeZone]);
  return time;
}

export default function Contact() {
  const ref = useReveal<HTMLElement>();
  const cta = useMagnetic<HTMLAnchorElement>(0.18);
  const time = useLocalTime(profile.timezone);

  return (
    <footer
      id="contact"
      ref={ref}
      className="relative flex min-h-[82svh] flex-col justify-between"
      style={{ padding: "var(--section) var(--gutter) calc(var(--gutter) * 0.8)" }}
      data-bg="dark"
    >
      <div>
        <div className="label flex items-center gap-3" data-reveal>
          <span className="opacity-50">07</span>
          <span>Contact &amp; Portals</span>
        </div>
        <h2 className="display mt-6" data-mask style={{ fontSize: "clamp(2.8rem, 8vw, 8rem)" }}>
          <span className="mask">
            <span className="line">Let&apos;s build</span>
          </span>
          <span className="mask">
            <span className="line">
              something that <span className="serif text-accent">holds.</span>
            </span>
          </span>
        </h2>

        <div className="mt-10 flex flex-wrap items-center gap-3" data-reveal>
          <a ref={cta} href={`mailto:${profile.email}`} className="cta text-[clamp(0.95rem,1.4vw,1.2rem)] font-medium tracking-[-0.01em]">
            <span className="cta-dot" />
            {profile.email}
          </a>
          <a href={profile.portfolioPdfUrl} target="_blank" rel="noreferrer" className="btn-ghost label">
            Portfolio PDF <span aria-hidden="true">↗</span>
          </a>
          <a href={profile.cvUrl} target="_blank" rel="noreferrer" className="btn-ghost label">
            CV <span aria-hidden="true">↗</span>
          </a>
        </div>
        <p className="label mt-5 opacity-55" data-reveal="0.08">
          {profile.availability} · Remote-first
        </p>
      </div>

      <div className="mt-16">
        {/* 3 Specialist Portals Footer Dock */}
        <div className="grid border-t border-line md:grid-cols-3" data-reveal>
          {specialistPortals.map((p, idx) => (
            <a
              key={p.id}
              href={p.href}
              target="_blank"
              rel="noreferrer"
              className={`group flex items-center justify-between gap-4 px-2 py-5 transition-colors hover:bg-surface md:px-5 ${
                idx ? "border-t border-line md:border-t-0 md:border-l" : ""
              }`}
            >
              <span className="min-w-0">
                <span className="label block text-accent">Portal {p.index} · {p.shortTag}</span>
                <span className="mt-1 block font-medium">{p.title}</span>
                <span className="label mt-1 block truncate opacity-45">{p.domain}</span>
              </span>
              <span className="arrow shrink-0">↗</span>
            </a>
          ))}
        </div>

        {/* 4 Social Channels */}
        <ul className="grid grid-cols-2 border-t border-line md:grid-cols-4">
          {LINKS.map((l, i) => (
            <li key={l.label} className={i % 2 ? "border-l border-line md:border-l" : i ? "md:border-l md:border-line" : ""} data-reveal={String(i * 0.04)}>
              <a href={l.href} target="_blank" rel="noreferrer" className="group flex flex-col gap-2 px-2 py-5 md:px-5">
                <span className="flex items-center justify-between font-medium">
                  {l.label}
                  <span aria-hidden="true" className="arrow">
                    ↗
                  </span>
                </span>
                <span className="label truncate opacity-45">{l.meta}</span>
              </a>
            </li>
          ))}
        </ul>

        <div className="label flex flex-col gap-3 border-t border-line pt-6 opacity-60 sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} {profile.name}</span>
          <span className="flex items-center gap-2">
            <i className="pulse inline-block h-1.5 w-1.5 rounded-full bg-accent" />
            Medan <span className="num">{time || "--:--"}</span> {profile.tzLabel}
          </span>
          <button type="button" onClick={() => scrollTo(0)} className="u-link self-start sm:self-auto">
            Back to top ↑
          </button>
        </div>
      </div>
    </footer>
  );
}
