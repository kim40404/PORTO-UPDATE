import { useReveal } from "../hooks/useReveal";
import { specialistPortals } from "../data/content";

export default function PortalsHub() {
  const ref = useReveal<HTMLElement>();

  return (
    <section
      id="portals"
      ref={ref}
      className="relative border-b border-line"
      style={{ padding: "var(--section) var(--gutter)" }}
      data-bg="dark"
    >
      <header className="grid gap-6 md:grid-cols-12 md:items-end">
        <div className="md:col-span-7">
          <div className="label flex items-center gap-3" data-reveal>
            <span className="text-accent">01</span>
            <span>Three Specialist Portals</span>
          </div>
          <h2 className="h1 mt-5" data-mask>
            <span className="mask">
              <span className="line">One engineer,</span>
            </span>
            <span className="mask">
              <span className="line">
                three dedicated <span className="serif text-accent">worlds.</span>
              </span>
            </span>
          </h2>
        </div>
        <p className="max-w-[38ch] text-muted md:col-span-4 md:col-start-9" data-reveal="0.08">
          Each discipline has its own dedicated live web portfolio, tailored architecture, and downloadable dossier. Click any portal to launch it.
        </p>
      </header>

      <div className="mt-12 grid gap-6 lg:grid-cols-3">
        {specialistPortals.map((p, i) => (
          <a
            key={p.id}
            href={p.href}
            target="_blank"
            rel="noreferrer"
            data-reveal={String(i * 0.07)}
            className="group relative flex flex-col justify-between border border-line bg-surface p-6 transition-all duration-500 ease-[var(--e-out)] hover:-translate-y-1.5 hover:border-[var(--accent)] sm:p-7"
          >
            <div>
              {/* Top telemetry bar */}
              <div className="label flex items-center justify-between border-b border-line pb-4">
                <span className="flex items-center gap-2.5">
                  <span
                    className="inline-block h-2 w-2 rounded-full"
                    style={{ backgroundColor: p.dotColor }}
                    aria-hidden="true"
                  />
                  <span>Portal {p.index}</span>
                </span>
                <span className="num opacity-55 group-hover:text-accent group-hover:opacity-100">
                  {p.domain} ↗
                </span>
              </div>

              {/* Visual preview frame */}
              <div className="plate relative mt-5 aspect-[16/9] overflow-hidden">
                <img
                  src={p.preview}
                  alt={`${p.title} live web preview`}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-top transition-transform duration-700 ease-[var(--e-out)] group-hover:scale-[1.03]"
                />
              </div>

              {/* Role & razor-sharp summary */}
              <div className="mt-6">
                <span className="label opacity-50">{p.eyebrow}</span>
                <h3 className="h3 mt-2 flex items-baseline justify-between gap-3">
                  <span className="work-title">{p.title}</span>
                </h3>
                <p className="mt-3 text-[0.96rem] leading-relaxed text-muted">{p.summary}</p>
              </div>
            </div>

            <div className="mt-7 pt-5 border-t border-line">
              {/* Proof metrics strip */}
              <div className="grid grid-cols-2 gap-3 pb-5">
                {p.metrics.map((m) => (
                  <div key={m.label}>
                    <div className="num text-[1.45rem] font-light leading-none tracking-[-0.03em] text-accent">
                      {m.value}
                    </div>
                    <div className="label mt-1.5 opacity-50">{m.label}</div>
                  </div>
                ))}
              </div>

              {/* Launch footer */}
              <div className="label flex items-center justify-between border-t border-line pt-4 text-accent">
                <span>Open Dedicated Web</span>
                <span className="transition-transform duration-300 group-hover:translate-x-1">
                  Launch ↗
                </span>
              </div>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
