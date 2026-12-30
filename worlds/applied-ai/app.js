/* ==========================================================================
   Kimsang Silalahi — AI Engineer (Zero-Jank 120fps Engine + Slide-Over v21)
   ========================================================================== */

(function () {
  "use strict";

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const inIframe = window.parent && window.parent !== window;
  const isCoarse = window.matchMedia("(pointer: coarse)").matches;
  const root = document.documentElement;
  let worldPaused = inIframe;
  let triadMotionOn = !prefersReduced;
  const resumeCallbacks = [];

  // 1. Theme Toggle
  const themeBtn = document.getElementById("theme-toggle");
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      themeBtn.textContent = next === "dark" ? "Light" : "Dark";
    });
  }

  // 2. Stuck-Free Single Circular Cursor + Parent Handoff Bridge
  let ec = null;
  if (inIframe) {
    const st = document.createElement("style");
    st.textContent = `
      @media (min-width: 901px) {
        .top-shell, .hero-section, .section-block, .site-footer { padding-left: 104px !important; }
      }
      @media (hover: hover) and (pointer: fine) {
        html, body, *, a, button { cursor: none !important; }
        .triad-oopif-cursor {
          position: fixed; top: 0; left: 0; width: 24px; height: 24px;
          margin-left: -12px; margin-top: -12px; border-radius: 50%;
          border: 1.75px solid #FFFFFF; box-shadow: 0 0 0 1px rgba(0,0,0,0.58);
          background: rgba(255,255,255,0.04); pointer-events: none; z-index: 99999;
          opacity: 0; transform: translate3d(-100px,-100px,0);
          transition: width 0.2s cubic-bezier(0.16,1,0.3,1), height 0.2s cubic-bezier(0.16,1,0.3,1), margin 0.2s cubic-bezier(0.16,1,0.3,1), opacity 0.12s ease, background-color 0.18s ease;
        }
        .triad-oopif-cursor.is-vis { opacity: 1; }
        .triad-oopif-cursor.is-hover { width: 42px; height: 42px; margin-left: -21px; margin-top: -21px; background: rgba(94,234,212,0.14); border-color: #5EEAD4; }
        .triad-oopif-cursor.is-down { width: 16px !important; height: 16px !important; margin-left: -8px !important; margin-top: -8px !important; background: rgba(255,255,255,0.75); }
      }
      .cursor-ring { display: none !important; }
    `;
    document.head.appendChild(st);

    if (!isCoarse) {
      ec = document.createElement("div");
      ec.className = "triad-oopif-cursor";
      ec.setAttribute("aria-hidden", "true");
      document.body.appendChild(ec);

      let cx = -100, cy = -100, rafPending = false, parentNotified = false, lastTarget = null;
      const flushCursor = () => {
        rafPending = false;
        ec.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
        const hit = lastTarget && lastTarget.closest && lastTarget.closest("a, button, [role='button'], input, summary");
        ec.classList.toggle("is-hover", Boolean(hit));
      };

      window.addEventListener("pointermove", (e) => {
        cx = e.clientX;
        cy = e.clientY;
        lastTarget = e.target;
        ec.classList.add("is-vis");
        if (!parentNotified) {
          parentNotified = true;
          window.parent.postMessage({ type: "TRIAD_CHILD_CURSOR" }, "*");
        }
        if (!rafPending) {
          rafPending = true;
          requestAnimationFrame(flushCursor);
        }
      }, { passive: true });

      const hideChildCursor = () => {
        parentNotified = false;
        ec.classList.remove("is-vis", "is-down", "is-hover");
      };
      document.addEventListener("mouseleave", hideChildCursor, { passive: true });
      window.addEventListener("blur", hideChildCursor, { passive: true });
      window.addEventListener("pointerdown", () => ec.classList.add("is-down"), { passive: true });
      window.addEventListener("pointerup", () => ec.classList.remove("is-down"), { passive: true });
      window.__hideTriadChildCursor = hideChildCursor;
    }

    window.addEventListener("pointerdown", (e) => {
      const hit = e.target && e.target.closest && e.target.closest("a, button, [role='button']");
      if (hit) window.parent.postMessage({ type: "TRIAD_UI_CLICK" }, "*");
    }, { capture: true, passive: true });
  } else if (!isCoarse) {
    const ring = document.getElementById("cursor-ring");
    if (ring) {
      window.addEventListener("pointermove", (e) => {
        ring.classList.add("is-vis");
        ring.style.transform = `translate3d(${e.clientX.toFixed(1)}px, ${e.clientY.toFixed(1)}px, 0)`;
        const hit = e.target && e.target.closest && e.target.closest("a, button, [role='button'], input");
        ring.classList.toggle("is-hover", Boolean(hit));
      }, { passive: true });
      document.addEventListener("mouseleave", () => ring.classList.remove("is-vis"), { passive: true });
      window.addEventListener("blur", () => ring.classList.remove("is-vis"), { passive: true });
    }
  }

  // 3. Choreographed World Entrance & Portal Lifecycle
  function runWorldChoreo() {
    if (typeof window.gsap === "undefined" || prefersReduced || !triadMotionOn) return;
    const gsap = window.gsap;
    gsap.killTweensOf("[data-choreo], .sys-card:not(.is-extra-hidden)");
    gsap.fromTo(
      "[data-choreo]",
      { opacity: 0, y: 24, scale: 0.985 },
      { opacity: 1, y: 0, scale: 1, duration: 0.78, stagger: 0.08, ease: "power3.out", clearProps: "transform" }
    );
    gsap.fromTo(
      ".sys-card:not(.is-extra-hidden)",
      { opacity: 0, y: 22 },
      { opacity: 1, y: 0, duration: 0.65, stagger: 0.05, delay: 0.12, ease: "power3.out", clearProps: "opacity" }
    );
  }
  if (!inIframe) runWorldChoreo();

  window.addEventListener("message", (ev) => {
    if (!ev.data || typeof ev.data !== "object") return;
    if (ev.data.type === "TRIAD_PARENT_CURSOR") {
      if (window.__hideTriadChildCursor) window.__hideTriadChildCursor();
    } else if (ev.data.type === "TRIAD_WORLD_PAUSE") {
      worldPaused = true;
    } else if (ev.data.type === "TRIAD_WORLD_ENTER") {
      if (typeof ev.data.motionEnabled === "boolean") triadMotionOn = ev.data.motionEnabled;
      worldPaused = false;
      resumeCallbacks.forEach((fn) => fn());
      runWorldChoreo();
    } else if (ev.data.type === "TRIAD_SET_MOTION") {
      triadMotionOn = Boolean(ev.data.enabled);
    }
  });

  // 4. Systems Data + Slide-Over Detail & Dossier Sheet
  const SYSTEMS = {
    "agentwall": {
      tag: "01 · NPM & STDIO MCP SECURITY",
      title: "agentwall",
      shot: "assets/agentwall-sol.jpg",
      desc: "Intercepts Claude Code PreToolUse/PostToolUse hooks and wraps JSON-RPC stdio MCP servers—blocking .env and ~/.ssh exfiltration while redacting leaked API keys before execution.",
      kv: [["Latency", "~0.06 ms · 0 deps"], ["Test Suite", "104 passing (Win/Mac/Linux)"], ["Planes", "PreToolUse · PostToolUse · MCP"], ["Static Scan", "SKILL.md prompt injection"]],
      cmd: "npx -y agentwall-cli install",
      links: [
        ["Live Simulator ↗", "https://kimsang-agent-suite.vercel.app/#agentwall", true],
        ["GitHub ↗", "https://github.com/kim40404/agentwall", false],
        ["npm Package ↗", "https://www.npmjs.com/package/agentwall-cli", false]
      ]
    },
    "prove-it": {
      tag: "02 · STATISTICAL SKILL EVALS",
      title: "prove-it",
      shot: "assets/prove-it-sol.jpg",
      desc: "Mines real bugfix commits from git history (--from-git), locks test diffs out of agent reach inside disposable git worktrees, and computes 95% bootstrap confidence intervals.",
      kv: [["Measured Lift", "+38 pts pass · −50% cost"], ["Isolation", "Clean git worktrees"], ["Statistics", "Wilson + 95% Bootstrap CIs"], ["Verdicts", "PROVEN · MIXED · HURTS"]],
      cmd: "npx -y prove-it-cli init --from-git 5",
      links: [
        ["Interactive CI Report ↗", "https://kimsang-agent-suite.vercel.app/demos/prove-it-report.html", true],
        ["GitHub ↗", "https://github.com/kim40404/prove-it", false]
      ]
    },
    "flyrank": {
      tag: "03 · LARGE-SCALE SEARCH ML",
      title: "FlyRank Search Ranking ML",
      shot: "assets/huggingface-800.webp",
      desc: "Engineered during my FlyRank AI ML Internship: strict client-holdout validation preventing cross-tenant leakage, lifting Precision@50 ~3× across ~79M Google Search rows queried out-of-core via DuckDB.",
      kv: [["Precision@50", "0.24 → 0.74 (~3× lift)"], ["Dataset Scale", "~79M rows · 44 features"], ["Validation", "Strict client-holdout split"], ["LLM Workflows", "−80% drafting time"]],
      cmd: "",
      links: [["Reference Pipeline Repo ↗", "https://github.com/kim40404/flyrank-ml-internship-starter", true]]
    },
    "api-anything": {
      tag: "04 · HAR-TO-SDK COMPILER",
      title: "api-anything",
      shot: "assets/api-anything-sol.jpg",
      desc: "Collapses dynamic REST/GraphQL browser traces into parameterized schemas, strips 100% of Bearer/Cookie tokens on disk, and emits a 12-file TS/Python SDK + write-gated MCP bundle replaying in 9 ms.",
      kv: [["Wire Replay", "~9 ms vs 10,420 ms browser"], ["Emitted Bundle", "TS ESM · Python · OpenAPI 3.1"], ["Secret Hygiene", "0 tokens persisted on disk"], ["MCP Safety", "Write mutations env-gated"]],
      cmd: "npx -y api-anything-cli compile session.har",
      links: [
        ["Codegen Explorer ↗", "https://kimsang-agent-suite.vercel.app/#api-anything", true],
        ["GitHub ↗", "https://github.com/kim40404/api-anything", false]
      ]
    },
    "qa-anything": {
      tag: "05 · AUTONOMOUS QA AGENT",
      title: "qa-anything",
      shot: "assets/qa-anything-sol.jpg",
      desc: "Crawls reachable routes, fuzzes forms with live DOM XSS execution canaries (zero regex false positives), audits 1280px/390px layout overflow, and synthesizes Playwright spec.ts regression tests.",
      kv: [["XSS Canary", "Live DOM execution (0 FP)"], ["CI Artifacts", "Playwright · SARIF 2.1.0"], ["Layout Audit", "1280px & 390px + WCAG"], ["Safety Lock", "Remote URLs forced read-only"]],
      cmd: "npx -y qa-anything http://localhost:3000 --synthesize",
      links: [
        ["Sample QA Report ↗", "https://kimsang-agent-suite.vercel.app/demos/qa-report.html", true],
        ["GitHub ↗", "https://github.com/kim40404/qa-anything", false]
      ]
    },
    "citeready": {
      tag: "06 · RESILIENT LLM SERVING",
      title: "CiteReady",
      shot: "assets/citeready-live-800.webp",
      desc: "Combines deterministic HTML/JSON-LD extraction with local Llama 3.1 semantic scoring wrapped in LiteLLM + Tenacity retries for $0-inference AI search visibility audits.",
      kv: [["Inference Cost", "$0 local Ollama + cloud proxy"], ["Resilience", "LiteLLM + Tenacity fallback"], ["Backend", "FastAPI · SQLAlchemy · Cloud Run"], ["Frontend", "Next.js 15 · Recharts"]],
      cmd: "",
      links: [
        ["Open Live App ↗", "https://cite-ready.vercel.app", true],
        ["GitHub ↗", "https://github.com/kim40404/CiteReady", false]
      ]
    },
    "churn": {
      tag: "07 · CONTAINERIZED MLOPS",
      title: "Telco Churn & LTV MLOps",
      shot: "assets/churn-dashboard-800.webp",
      desc: "SMOTE-balanced XGBoost churn probability paired with Cox proportional-hazards survival to rank revenue-at-risk—tracked in MLflow, served via Docker Compose, and monitored in Grafana.",
      kv: [["Models", "XGBoost + CoxPH + SMOTE"], ["Explainability", "Per-customer SHAP drivers"], ["Observability", "MLflow · Prometheus · Grafana"], ["CI Gate", "GitHub Actions · Pytest"]],
      cmd: "",
      links: [["GitHub Repository ↗", "https://github.com/kim40404/mlops-churn-dicoding", true]]
    },
    "remake": {
      tag: "08 · PERCEPTUAL SIGNAL COMPILER",
      title: "remake-anything",
      shot: "assets/remake-anything-sol.jpg",
      desc: "FFmpeg scene cut detection, k-means++ CIELAB L*a*b* clustering, and 8kHz RMS beat extraction graded across 6 perceptual SSIM axes into typed Remotion TSX.",
      kv: [["Convergence", "91 / 100 across 6 SSIM axes"], ["Dependencies", "0 npm deps + local FFmpeg"]],
      cmd: "npx -y remake-anything analyze ref.mp4",
      links: [
        ["6-Axis Score Diff ↗", "https://kimsang-agent-suite.vercel.app/demos/remake-score.html", true],
        ["GitHub ↗", "https://github.com/kim40404/remake-anything", false]
      ]
    },
    "lolospcpm": {
      tag: "09 · TOKEN-GATED AI & OPEN DATA",
      title: "LolosPCPM & ID–EN Agentic Dataset",
      shot: "assets/lolos-pcpm-800.webp",
      desc: "Multi-agent simulator enforcing per-user PostgreSQL/Prisma token budgets (120+ users in <24h at $0 budget), paired with our 1,182-pair Polars-cleaned Hugging Face dataset (2,100+ downloads).",
      kv: [["Launch Traction", "120+ users in <24h ($0)"], ["HF Dataset", "2,100+ downloads · 1,182 pairs"]],
      cmd: "",
      links: [
        ["LolosPCPM Live ↗", "https://lolos-pcpm-ai.vercel.app", true],
        ["HF Dataset ↗", "https://huggingface.co/datasets/Kimsang766/agentic-ai-instructions-id-en-cleaned", false]
      ]
    },
    "jobagent": {
      tag: "10 · AUTONOMOUS CRON AGENT",
      title: "Job Application AI Agent",
      shot: "assets/agentwall-sol.jpg",
      desc: "Daily scheduled GitHub Actions Playwright scraper scoring semantic CV fit with Groq LLMs (694 roles scored → 22 ≥80% high-precision matches in 48h at $0 runtime cost).",
      kv: [["Throughput", "694 listings scored / 48h"], ["Match Gate", "≥80% semantic CV threshold"]],
      cmd: "",
      links: [["Architecture Post ↗", "https://www.linkedin.com/feed/update/urn:li:activity:7514296434008080384/", true]]
    },
    "eplcgan": {
      tag: "11 · DEEP GENERATIVE TACTICS",
      title: "EPL Passing Conditional GAN",
      shot: "assets/churn-dashboard-800.webp",
      desc: "PyTorch Conditional GAN synthesizing Premier League passing networks paired with an interactive D3.js & Streamlit tactical explorer presented to local football clubs.",
      kv: [["Architecture", "PyTorch Conditional GAN"], ["Visualization", "React · D3.js · Streamlit"]],
      cmd: "",
      links: [["Live CGAN App ↗", "https://siahaanplaymaker.streamlit.app/", true]]
    },
    "beemy": {
      tag: "12 · EDGE IOT & CLUSTERING",
      title: "BeeMy Edge IoT & DBSCAN ML",
      shot: "assets/growmate-800.webp",
      desc: "ESP32 sensor + Firebase + React monitoring running a 92%-accurate K-NN honey-quality classifier alongside a 245-player K-Means & DBSCAN clustering platform.",
      kv: [["Edge Accuracy", "92% K-NN · ESP32 + Firebase"], ["Clustering", "K-Means + DBSCAN (245+)"]],
      cmd: "",
      links: [
        ["BeeMy Dashboard ↗", "https://beemy-fe0b9.web.app/", true],
        ["GrowMate App ↗", "https://growmate-app.vercel.app/", false]
      ]
    }
  };

  const sheet = document.getElementById("detail-sheet");
  const backdrop = document.getElementById("sheet-backdrop");
  const sheetClose = document.getElementById("sheet-close");
  const sheetKicker = document.getElementById("sheet-kicker");
  const projBody = document.getElementById("sheet-project-body");
  const dossierBody = document.getElementById("sheet-dossier-body");

  function openSheet() {
    if (!sheet || !backdrop) return;
    backdrop.hidden = false;
    sheet.classList.add("is-open");
    sheet.setAttribute("aria-hidden", "false");
  }

  function closeSheet() {
    if (!sheet || !backdrop) return;
    sheet.classList.remove("is-open");
    sheet.setAttribute("aria-hidden", "true");
    setTimeout(() => {
      if (!sheet.classList.contains("is-open")) backdrop.hidden = true;
    }, 320);
  }

  if (sheetClose) sheetClose.addEventListener("click", closeSheet);
  if (backdrop) backdrop.addEventListener("click", closeSheet);

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (sheet && sheet.classList.contains("is-open")) {
        e.stopPropagation();
        closeSheet();
      } else if (inIframe) {
        window.parent.postMessage({ type: "TRIAD_ESC_KEY" }, "*");
      }
    }
  });

  function openSystemDetail(id) {
    const s = SYSTEMS[id];
    if (!s || !projBody || !dossierBody) return;
    if (sheetKicker) sheetKicker.textContent = s.tag;
    dossierBody.hidden = true;
    projBody.hidden = false;

    const kvHtml = (s.kv || [])
      .map(([k, v]) => `<div><span>${k}</span><strong>${v}</strong></div>`)
      .join("");
    const cmdHtml = s.cmd
      ? `<div class="sheet-cmd"><code>$ ${s.cmd}</code><button type="button" class="ghost-btn" data-copy-cmd="${s.cmd.replace(/"/g, "&quot;")}">Copy</button></div>`
      : "";
    const linksHtml = (s.links || [])
      .map(([label, url, primary]) => `<a class="${primary ? "primary-btn" : "secondary-btn"}" href="${url}" target="_blank" rel="noopener">${label}</a>`)
      .join("");

    projBody.innerHTML = `
      <img class="sheet-shot" src="${s.shot}" alt="${s.title}" />
      <h3 class="sheet-title">${s.title}</h3>
      <p class="sheet-sub">${s.desc}</p>
      <div class="sheet-kv">${kvHtml}</div>
      ${cmdHtml}
      <div style="display:flex;gap:10px;flex-wrap:wrap;">${linksHtml}</div>
    `;

    const copyBtn = projBody.querySelector("[data-copy-cmd]");
    if (copyBtn) {
      copyBtn.addEventListener("click", () => {
        navigator.clipboard.writeText(copyBtn.getAttribute("data-copy-cmd") || "").then(() => {
          copyBtn.textContent = "Copied ✓";
          setTimeout(() => (copyBtn.textContent = "Copy"), 1300);
        });
      });
    }
    projBody.scrollTop = 0;
    openSheet();
  }

  document.querySelectorAll("[data-sys-id]").forEach((card) => {
    const id = card.getAttribute("data-sys-id");
    card.addEventListener("click", () => openSystemDetail(id));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openSystemDetail(id);
      }
    });
  });

  function openDossier(tabKey) {
    if (!projBody || !dossierBody) return;
    if (sheetKicker) sheetKicker.textContent = "VERIFIED PROFILE & CREDENTIALS";
    projBody.hidden = true;
    dossierBody.hidden = false;
    const key = tabKey || "history";
    document.querySelectorAll("[data-dtab]").forEach((b) => b.classList.toggle("active", b.getAttribute("data-dtab") === key));
    document.querySelectorAll("[data-dpane]").forEach((p) => p.classList.toggle("is-active", p.getAttribute("data-dpane") === key));
    dossierBody.scrollTop = 0;
    openSheet();
  }

  document.querySelectorAll("[data-open-dossier]").forEach((btn) => {
    btn.addEventListener("click", () => openDossier(btn.getAttribute("data-open-dossier")));
  });

  document.querySelectorAll("[data-dtab]").forEach((tab) => {
    tab.addEventListener("click", () => {
      const key = tab.getAttribute("data-dtab");
      document.querySelectorAll("[data-dtab]").forEach((b) => b.classList.toggle("active", b === tab));
      document.querySelectorAll("[data-dpane]").forEach((p) => p.classList.toggle("is-active", p.getAttribute("data-dpane") === key));
    });
  });

  // 5. Bento Filter, Search & Show All 12 Toggle
  const cards = document.querySelectorAll(".sys-card");
  const moreBtn = document.getElementById("toggle-more-btn");
  const searchInput = document.getElementById("sys-search");
  let allExpanded = false;
  let activeGroup = "all";

  function applyCardVisibility() {
    const q = searchInput ? searchInput.value.trim().toLowerCase() : "";
    cards.forEach((c) => {
      const g = c.getAttribute("data-group");
      const isExtra = c.getAttribute("data-extra") === "1";
      const matchGroup = activeGroup === "all" || g === activeGroup;
      const matchQuery = !q || c.textContent.toLowerCase().includes(q);
      const hideAsExtra = isExtra && !allExpanded && activeGroup === "all" && !q;
      c.classList.toggle("is-extra-hidden", hideAsExtra);
      c.hidden = !(matchGroup && matchQuery);
    });
    if (moreBtn && moreBtn.parentElement) {
      moreBtn.parentElement.hidden = activeGroup !== "all" || Boolean(q);
    }
  }

  if (moreBtn) {
    moreBtn.addEventListener("click", () => {
      allExpanded = !allExpanded;
      moreBtn.textContent = allExpanded ? "− Show Top 6 Flagship Systems" : "+ Show All 12 Systems (06 More)";
      applyCardVisibility();
    });
  }

  document.querySelectorAll(".filter-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      activeGroup = tab.getAttribute("data-filter") || "all";
      document.querySelectorAll(".filter-tab").forEach((b) => b.classList.remove("active"));
      tab.classList.add("active");
      applyCardVisibility();
    });
  });

  if (searchInput) {
    searchInput.addEventListener("input", applyCardVisibility);
  }

  // Medan Clock
  const clockEl = document.getElementById("medan-clock");
  if (clockEl) {
    const fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Jakarta", hour: "2-digit", minute: "2-digit", hour12: false });
    const tick = () => (clockEl.textContent = fmt.format(new Date()) + " WIB");
    tick();
    setInterval(tick, 15000);
  }

  // 6. Live 60fps Runtime Simulator Canvas
  const canvas = document.getElementById("telemetry-canvas");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    let mode = "firewall";
    let w = 520, h = 280, dpr = 1;
    let t = 0, blockedCount = 104, modeReveal = 1;

    const hud1 = document.getElementById("hud-m1");
    const hud2 = document.getElementById("hud-m2");
    const hudState = document.getElementById("hud-state");
    const simGuide = document.getElementById("sim-guide");

    const MODE_COPY = {
      firewall: {
        guide: "<strong>agentwall:</strong> Blocks <code>.env</code> leaks &amp; masks API keys in <strong>0.06 ms</strong>.",
        m1: "0.06 ms / call",
        m2: () => blockedCount + " leaks blocked",
        state: "● Active"
      },
      worktree: {
        guide: "<strong>prove-it:</strong> Clean git-worktree A/B tests (<strong>44% → 82% pass</strong>, −50% cost).",
        m1: "+38% pass lift",
        m2: () => "−50% token cost",
        state: "● 95% CI proven"
      },
      ranker: {
        guide: "<strong>FlyRank ML:</strong> ~79M-row DuckDB ranker (<strong>24% → 74% top-50 accuracy</strong>).",
        m1: "0.24 → 0.74 (3×)",
        m2: () => "~79M DuckDB rows",
        state: "● Client holdout"
      }
    };

    function resize() {
      const r = canvas.parentElement.getBoundingClientRect();
      dpr = Math.min(1.5, window.devicePixelRatio || 1);
      w = Math.max(260, r.width);
      h = Math.max(220, r.height);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize, { passive: true });

    function roundRect(x, y, rw, rh, rad) {
      const r = Math.min(rad, rw * 0.5, rh * 0.5);
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + rw, y, x + rw, y + rh, r);
      ctx.arcTo(x + rw, y + rh, x, y + rh, r);
      ctx.arcTo(x, y + rh, x, y, r);
      ctx.arcTo(x, y, x + rw, y, r);
      ctx.closePath();
    }

    const orbs = [
      { lane: 0, prog: 0.1, speed: 0.0028 },
      { lane: 0, prog: 0.58, speed: 0.0028 },
      { lane: 1, prog: 0.32, speed: 0.0024 },
      { lane: 2, prog: 0.18, speed: 0.0026 },
      { lane: 2, prog: 0.68, speed: 0.0026 }
    ];
    const ripples = [];

    function applyMode(nextMode) {
      mode = nextMode;
      modeReveal = 0.1;
      const meta = MODE_COPY[mode] || MODE_COPY.firewall;
      if (simGuide) simGuide.innerHTML = meta.guide;
      if (hud1) hud1.textContent = meta.m1;
      if (hud2) hud2.textContent = meta.m2();
      if (hudState) hudState.textContent = meta.state;
    }

    document.querySelectorAll(".mode-btn:not(.mode-btn--attack)").forEach((b) => {
      b.addEventListener("click", () => {
        document.querySelectorAll(".mode-btn:not(.mode-btn--attack)").forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        applyMode(b.getAttribute("data-mode") || "firewall");
      });
    });

    const attackBtn = document.getElementById("inject-attack-btn");
    if (attackBtn) {
      attackBtn.addEventListener("click", () => {
        document.querySelectorAll(".mode-btn:not(.mode-btn--attack)").forEach((x) => {
          x.classList.toggle("active", x.getAttribute("data-mode") === "firewall");
        });
        if (mode !== "firewall") applyMode("firewall");
        orbs.push({ lane: 2, prog: 0.02, speed: 0.0038, temp: true });
        orbs.push({ lane: 2, prog: -0.1, speed: 0.0038, temp: true });
      });
    }

    function drawFirewall() {
      const compact = w < 460;
      const padX = compact ? 16 : 26;
      const startX = padX + (compact ? 68 : 98);
      const endX = w - padX - (compact ? 70 : 102);
      const gateX = (startX + endX) * 0.5;
      const spanX = Math.max(80, endX - startX);
      const laneY = [h * 0.32, h * 0.56, h * 0.8];

      ctx.font = "600 11px 'Plus Jakarta Sans', sans-serif";
      ctx.fillStyle = "rgba(245,246,248,0.5)";
      ctx.textAlign = "left";
      ctx.fillText("Agent Call", padX, 24);
      ctx.textAlign = "center";
      ctx.fillStyle = "#5EEAD4";
      ctx.fillText("agentwall (0.06 ms)", gateX, 24);
      ctx.textAlign = "right";
      ctx.fillStyle = "rgba(245,246,248,0.5)";
      ctx.fillText("Outcome", w - padX, 24);

      roundRect(gateX - 14, laneY[0] - 24, 28, laneY[2] - laneY[0] + 48, 14);
      ctx.fillStyle = "rgba(94,234,212,0.08)";
      ctx.fill();
      ctx.strokeStyle = "rgba(94,234,212,0.38)";
      ctx.lineWidth = 1;
      ctx.stroke();

      const lanes = [
        { inL: "Safe tool", outL: "✓ Allowed", outC: "#5EEAD4" },
        { inL: "API key sk-*", outL: "✓ Masked", outC: "#5EEAD4" },
        { inL: "Read .env", outL: "✕ Blocked", outC: "#FCA5A5" }
      ];

      lanes.forEach((L, idx) => {
        const y = laneY[idx];
        ctx.font = "500 11px 'Plus Jakarta Sans', sans-serif";
        ctx.textAlign = "left";
        ctx.fillStyle = "rgba(245,246,248,0.75)";
        ctx.fillText(L.inL, padX, y + 4);
        ctx.textAlign = "right";
        ctx.fillStyle = L.outC;
        ctx.fillText(L.outL, w - padX, y + 4);

        ctx.strokeStyle = "rgba(245,246,248,0.1)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(startX, y);
        ctx.lineTo(gateX - 14, y);
        ctx.stroke();

        ctx.strokeStyle = idx === 2 ? "rgba(252,165,165,0.1)" : "rgba(94,234,212,0.2)";
        if (idx === 2) ctx.setLineDash([3, 4]);
        ctx.beginPath();
        ctx.moveTo(gateX + 14, y);
        ctx.lineTo(endX, y);
        ctx.stroke();
        ctx.setLineDash([]);
      });

      for (let i = orbs.length - 1; i >= 0; i--) {
        const ob = orbs[i];
        if (triadMotionOn) ob.prog += ob.speed;
        const y = laneY[ob.lane];
        if (ob.lane === 2 && ob.prog >= 0.48) {
          ripples.push({ x: gateX - 10, y, r: 4, a: 0.6 });
          blockedCount++;
          if (hud2 && mode === "firewall") hud2.textContent = blockedCount + " leaks blocked";
          if (ob.temp) { orbs.splice(i, 1); continue; }
          ob.prog = -0.04;
        } else if (ob.prog > 1.04) {
          if (ob.temp) { orbs.splice(i, 1); continue; }
          ob.prog = -0.04;
        }
        if (ob.prog < 0) continue;
        const x = startX + ob.prog * spanX;
        const color = ob.lane === 2 ? "#FCA5A5" : ob.prog >= 0.5 ? "#5EEAD4" : ob.lane === 1 ? "#FDE68A" : "#FFFFFF";
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x, y, 4.2, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let r = ripples.length - 1; r >= 0; r--) {
        const rp = ripples[r];
        rp.r += 0.5;
        rp.a *= 0.92;
        if (rp.a < 0.03) { ripples.splice(r, 1); continue; }
        ctx.strokeStyle = `rgba(252,165,165,${rp.a.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.textAlign = "left";
    }

    function drawWorktree() {
      const padX = 30;
      const barW = Math.max(120, w - padX * 2);
      const y1 = h * 0.34, y2 = h * 0.68;

      ctx.font = "500 12px 'Plus Jakarta Sans', sans-serif";
      ctx.fillStyle = "rgba(245,246,248,0.65)";
      ctx.textAlign = "left";
      ctx.fillText("Baseline Agent (No Skill)", padX, y1 - 12);
      ctx.textAlign = "right";
      ctx.fillText("44% pass", padX + barW, y1 - 12);
      roundRect(padX, y1, barW, 18, 9);
      ctx.fillStyle = "rgba(245,246,248,0.07)";
      ctx.fill();
      roundRect(padX, y1, Math.max(16, barW * 0.44 * modeReveal), 18, 9);
      ctx.fillStyle = "rgba(245,246,248,0.35)";
      ctx.fill();

      ctx.textAlign = "left";
      ctx.fillStyle = "#FFFFFF";
      ctx.fillText("prove-it Verified Skill (Clean Git Worktree)", padX, y2 - 12);
      ctx.textAlign = "right";
      ctx.fillStyle = "#5EEAD4";
      ctx.fillText("82% pass (+38%)", padX + barW, y2 - 12);
      roundRect(padX, y2, barW, 20, 10);
      ctx.fillStyle = "rgba(245,246,248,0.07)";
      ctx.fill();
      roundRect(padX, y2, Math.max(18, barW * 0.82 * modeReveal), 20, 10);
      ctx.fillStyle = "#5EEAD4";
      ctx.fill();
      ctx.textAlign = "left";
    }

    function drawRanker() {
      const padL = 32, padR = 32, padT = 34, padB = 34;
      const cw = Math.max(100, w - padL - padR);
      const ch = Math.max(80, h - padT - padB);

      ctx.strokeStyle = "#5EEAD4";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let i = 0; i <= 36; i++) {
        const px = padL + (i / 36) * cw;
        const val = (0.82 - (i / 36) * 0.1 + Math.sin(i * 0.2 + t * 0.02) * 0.006) * modeReveal;
        const py = padT + ch - val * ch;
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.stroke();

      ctx.strokeStyle = "rgba(245,246,248,0.4)";
      ctx.lineWidth = 1.6;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      for (let i = 0; i <= 36; i++) {
        const px = padL + (i / 36) * cw;
        const val = (0.26 - (i / 36) * 0.04) * modeReveal;
        const py = padT + ch - val * ch;
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.font = "600 11.5px 'Plus Jakarta Sans', sans-serif";
      ctx.fillStyle = "#5EEAD4";
      ctx.fillText("Learned DuckDB Ranker (~79M Rows) — 74% Top-50", padL, padT + 10);
      ctx.fillStyle = "rgba(245,246,248,0.52)";
      ctx.fillText("Heuristic Rules Baseline — 24% Top-50", padL, padT + ch - 24);
    }

    let running = false, inView = true;
    if (typeof window.IntersectionObserver === "function") {
      new IntersectionObserver((entries) => {
        inView = Boolean(entries[0] && entries[0].isIntersecting);
        if (inView && !running && !worldPaused) {
          running = true;
          requestAnimationFrame(loop);
        }
      }, { threshold: 0.02 }).observe(canvas);
    }

    function loop() {
      if (worldPaused || !inView) { running = false; return; }
      t++;
      modeReveal += (1 - modeReveal) * 0.1;
      ctx.clearRect(0, 0, w, h);
      if (mode === "firewall") drawFirewall();
      else if (mode === "worktree") drawWorktree();
      else drawRanker();
      if (!prefersReduced) requestAnimationFrame(loop);
      else running = false;
    }

    function start() {
      resize();
      if (!running && !worldPaused && inView) {
        running = true;
        requestAnimationFrame(loop);
      }
    }
    resumeCallbacks.push(start);
    start();
  }
})();
