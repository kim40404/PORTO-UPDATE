/* ==========================================================================
   Kimsang Silalahi — AI Developer Advocate (Editorial Spread Engine v21)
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

  const themeBtn = document.getElementById("theme-toggle");
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      themeBtn.textContent = next === "dark" ? "Light" : "Dark";
    });
  }

  // Stuck-Free Single Circular Cursor + Parent Handoff
  if (inIframe) {
    const st = document.createElement("style");
    st.textContent = `
      @media (min-width: 901px) {
        .ed-masthead, .ed-hero, .ed-section, .ed-footer { padding-left: 104px !important; }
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
        .triad-oopif-cursor.is-hover { width: 42px; height: 42px; margin-left: -21px; margin-top: -21px; background: rgba(229,193,88,0.16); border-color: #E5C158; }
        .triad-oopif-cursor.is-down { width: 16px !important; height: 16px !important; margin-left: -8px !important; margin-top: -8px !important; background: rgba(255,255,255,0.75); }
      }
      .cursor-ring { display: none !important; }
    `;
    document.head.appendChild(st);

    if (!isCoarse) {
      const ec = document.createElement("div");
      ec.className = "triad-oopif-cursor";
      ec.setAttribute("aria-hidden", "true");
      document.body.appendChild(ec);

      let cx = -100, cy = -100, rafPending = false, parentNotified = false, lastTarget = null;
      const flush = () => {
        rafPending = false;
        ec.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
        const hit = lastTarget && lastTarget.closest && lastTarget.closest("a, button, [role='button'], video");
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
          requestAnimationFrame(flush);
        }
      }, { passive: true });

      const hide = () => {
        parentNotified = false;
        ec.classList.remove("is-vis", "is-down", "is-hover");
      };
      document.addEventListener("mouseleave", hide, { passive: true });
      window.addEventListener("blur", hide, { passive: true });
      window.addEventListener("pointerdown", () => ec.classList.add("is-down"), { passive: true });
      window.addEventListener("pointerup", () => ec.classList.remove("is-down"), { passive: true });
      window.__hideTriadChildCursor = hide;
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
        const hit = e.target && e.target.closest && e.target.closest("a, button, [role='button'], video");
        ring.classList.toggle("is-hover", Boolean(hit));
      }, { passive: true });
      document.addEventListener("mouseleave", () => ring.classList.remove("is-vis"), { passive: true });
      window.addEventListener("blur", () => ring.classList.remove("is-vis"), { passive: true });
    }
  }

  function runWorldChoreo() {
    if (typeof window.gsap === "undefined" || prefersReduced || !triadMotionOn) return;
    const gsap = window.gsap;
    gsap.killTweensOf("[data-choreo], .mag-card");
    gsap.fromTo(
      "[data-choreo]",
      { opacity: 0, y: 24, scale: 0.985 },
      { opacity: 1, y: 0, scale: 1, duration: 0.8, stagger: 0.08, ease: "power3.out", clearProps: "transform" }
    );
    gsap.fromTo(
      ".mag-card",
      { opacity: 0, y: 20 },
      { opacity: 1, duration: 0.65, stagger: 0.05, delay: 0.14, ease: "power3.out", clearProps: "opacity" }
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

  // Voiced 1080p Broadcast Switcher + 60fps Gold Waveform
  const VIDEOS = [
    { src: "assets/agentwall-motion.mp4", poster: "assets/agentwall-sol.jpg", cmd: "npx -y agentwall-cli install", ep: "EP 01 / 05" },
    { src: "assets/prove-it-motion.mp4", poster: "assets/prove-it-sol.jpg", cmd: "npx -y prove-it-cli init --from-git 5", ep: "EP 02 / 05" },
    { src: "assets/api-anything-motion.mp4", poster: "assets/api-anything-sol.jpg", cmd: "npx -y api-anything-cli compile session.har", ep: "EP 03 / 05" },
    { src: "assets/remake-anything-motion.mp4", poster: "assets/remake-anything-sol.jpg", cmd: "npx -y remake-anything analyze ref.mp4", ep: "EP 04 / 05" },
    { src: "assets/intro-doodle.mp4", poster: "assets/frame_intro.jpg", cmd: "open https://www.tiktok.com/@fable6_", ep: "EP 05 / 05" }
  ];

  const vid = document.getElementById("hero-video");
  const cmdText = document.getElementById("stage-cmd");
  const epText = document.getElementById("stage-ep");
  const copyStageBtn = document.getElementById("stage-copy");

  document.querySelectorAll(".vid-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.getAttribute("data-idx") || 0);
      const item = VIDEOS[idx];
      if (!item) return;
      document.querySelectorAll(".vid-tab").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      if (vid) {
        vid.pause();
        vid.poster = item.poster;
        vid.src = item.src;
        vid.load();
      }
      if (cmdText) cmdText.textContent = "$ " + item.cmd;
      if (epText) epText.textContent = item.ep;
      if (copyStageBtn) copyStageBtn.setAttribute("data-cmd", item.cmd);
    });
  });

  if (copyStageBtn) {
    copyStageBtn.addEventListener("click", () => {
      navigator.clipboard.writeText(copyStageBtn.getAttribute("data-cmd") || "").then(() => {
        copyStageBtn.textContent = "Copied ✓";
        setTimeout(() => (copyStageBtn.textContent = "Copy npx"), 1300);
      });
    });
  }

  const waveCanvas = document.getElementById("wave-canvas");
  if (waveCanvas) {
    const wctx = waveCanvas.getContext("2d");
    let wt = 0, waveW = 320, waveH = 46, waveInView = true, waveRunning = false;

    function resizeWave() {
      const r = waveCanvas.parentElement.getBoundingClientRect();
      waveW = Math.max(1, r.width);
      waveH = Math.max(1, r.height);
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      waveCanvas.width = Math.round(waveW * dpr);
      waveCanvas.height = Math.round(waveH * dpr);
      wctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resizeWave();
    window.addEventListener("resize", resizeWave, { passive: true });

    if (typeof window.IntersectionObserver === "function") {
      new IntersectionObserver((entries) => {
        waveInView = Boolean(entries[0] && entries[0].isIntersecting);
        if (waveInView && !waveRunning && !worldPaused) {
          waveRunning = true;
          requestAnimationFrame(drawWave);
        }
      }, { threshold: 0.02 }).observe(waveCanvas);
    }

    function drawWave() {
      if (worldPaused || !waveInView) { waveRunning = false; return; }
      if (triadMotionOn) wt += vid && !vid.paused ? 0.14 : 0.045;
      wctx.clearRect(0, 0, waveW, waveH);
      const bars = Math.floor(waveW / 7);
      for (let i = 0; i < bars; i++) {
        const amp = (Math.sin(i * 0.28 + wt) * 0.5 + 0.5) * (Math.cos(i * 0.11 - wt * 0.7) * 0.5 + 0.5);
        const bh = Math.max(3, amp * (waveH - 12));
        wctx.fillStyle = i % 6 === 0 ? "#E5C158" : "#F7F5F0";
        wctx.globalAlpha = 0.36 + amp * 0.58;
        wctx.fillRect(i * 7 + 3, (waveH - bh) / 2, 2.5, bh);
      }
      wctx.globalAlpha = 1;
      if (!prefersReduced) requestAnimationFrame(drawWave);
      else waveRunning = false;
    }

    function startWave() {
      resizeWave();
      if (!waveRunning && !worldPaused && waveInView) {
        waveRunning = true;
        requestAnimationFrame(drawWave);
      }
    }
    resumeCallbacks.push(startWave);
    startWave();
  }

  // 5-Persona DX Terminal
  const DX = {
    prompt: {
      head: "PATH 01 // 1-SENTENCE AGENT PROMPT (SKILL.MD)",
      code: `"Install agentwall on this repository so every PreToolUse bash call and stdio MCP response is scanned for .env and API secrets, then run the self-test suite."`,
      out: "✓ Hook registered in .claude/settings.json (0.06 ms latency)\n✓ Self-test passed: 104 / 104 exfiltration vectors blocked"
    },
    mcp: {
      head: "PATH 02 // 1-LINE STDIO MCP SERVER (.MCP.JSON)",
      code: `{\n  "mcpServers": {\n    "agentwall": { "command": "npx", "args": ["-y", "agentwall-cli", "mcp"] },\n    "prove-it":  { "command": "npx", "args": ["-y", "prove-it-cli", "mcp"] }\n  }\n}`,
      out: "✓ Stdio JSON-RPC handshake ready · 0 runtime dependencies\n✓ Glama.ai schema validated · Write mutations safely env-gated"
    },
    cli: {
      head: "PATH 03 // ZERO-DEPENDENCY GUIDED NPX CLI",
      code: `$ npx -y qa-anything http://localhost:3000 --synthesize\n✓ Crawled 14 routes · Fuzzed 6 forms (0-FP live DOM XSS canary)\n✓ Emitted: qa-report.html · qa-results.sarif · qa-anything.spec.ts`,
      out: "✓ Synthesized 8 reproducible Playwright tests in ./tests/qa-anything.spec.ts"
    },
    ci: {
      head: "PATH 04 // 3-LINE GITHUB ACTION GATE",
      code: `- name: Audit Agent Skills & Benchmarks\n  run: |\n    npx -y agentwall-cli scan ./skills --format sarif > agentwall.sarif\n    npx -y prove-it-cli verify --ci --confidence 0.95`,
      out: "✓ Uploaded agentwall.sarif (0 prompt-injection findings)\n✓ prove-it 95% Bootstrap CI: +38.0 pts lift → VERDICT: PROVEN"
    },
    bilingual: {
      head: "PATH 05 // BILINGUAL EN (C1) & ID DEVELOPER DATA",
      code: `from datasets import load_dataset\nds = load_dataset("Kimsang766/agentic-ai-instructions-id-en-cleaned")\nprint(len(ds["train"]), "Polars-validated EN/ID agent tool-use pairs")`,
      out: "✓ Loaded 1,182 clean bilingual instruction pairs (2,100+ HF Hub downloads)"
    }
  };

  let curDx = "prompt";
  const dxHead = document.getElementById("dx-head");
  const dxCode = document.getElementById("dx-code");
  const dxOut = document.getElementById("dx-sim-out");
  const dxRun = document.getElementById("dx-run");
  const dxCopy = document.getElementById("dx-copy");

  document.querySelectorAll(".dx-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const k = btn.getAttribute("data-dx");
      if (!DX[k]) return;
      curDx = k;
      document.querySelectorAll(".dx-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      if (dxOut) dxOut.classList.remove("is-open");
      if (dxHead) dxHead.textContent = DX[k].head;
      if (dxCode) dxCode.textContent = DX[k].code;
    });
  });

  if (dxRun && dxOut) {
    dxRun.addEventListener("click", () => {
      dxOut.textContent = "Running verification...";
      dxOut.classList.add("is-open");
      setTimeout(() => { dxOut.textContent = DX[curDx].out; }, 200);
    });
  }
  if (dxCopy && dxCode) {
    dxCopy.addEventListener("click", () => {
      navigator.clipboard.writeText(dxCode.textContent.trim()).then(() => {
        dxCopy.textContent = "Copied ✓";
        setTimeout(() => (dxCopy.textContent = "Copy"), 1300);
      });
    });
  }

  // Slide-Over Feature & Session Detail Sheet
  const ITEMS = {
    "claude-viral": {
      kicker: "SHORT-FORM DEVELOPER EDUCATION",
      title: "Claude Code & 60fps Architecture Video Series",
      shot: "assets/frame_75_a.jpg?v=22",
      desc: "Produced 30+ deterministic 60fps code-animated tutorials (~860,000+ organic views, 459K breakout AI engineering short, 265.4K Claude Code & MCP walkthrough, 49.7K+ likes) mastered to −14 LUFS broadcast loudness.",
      links: [
        ["Watch on TikTok @fable6_ ↗", "https://www.tiktok.com/@fable6_", true],
        ["LinkedIn Technical Series ↗", "https://www.linkedin.com/in/kimsang-silalahi-3a8b13308/", false]
      ]
    },
    "agentwall": {
      kicker: "NPM & GLAMA MCP SECURITY",
      title: "agentwall — Interactive Attack Sandbox & CLI",
      shot: "assets/agentwall-sol.jpg",
      desc: "Shows developers live how malicious SKILL.md repositories exfiltrate .env and SSH credentials—and stops them in 0.06 ms across PreToolUse, PostToolUse, and JSON-RPC stdio MCP proxies (104 cross-OS tests).",
      links: [
        ["Open Interactive Sandbox ↗", "https://kimsang-agent-suite.vercel.app/#agentwall", true],
        ["GitHub Docs & Repo ↗", "https://github.com/kim40404/agentwall", false]
      ]
    },
    "prove-it": {
      kicker: "REPRODUCIBLE EVALUATION COOKBOOK",
      title: "prove-it — Git-Worktree A/B Skill Harness",
      shot: "assets/prove-it-sol.jpg",
      desc: "Teaches teams how to replace anecdotal vibe-checks with real held-out git bugfix commits inside disposable git worktrees—proving +38 pts higher pass rate and 50% lower token cost with 95% bootstrap confidence intervals.",
      links: [
        ["Live CI Benchmark Report ↗", "https://kimsang-agent-suite.vercel.app/demos/prove-it-report.html", true],
        ["GitHub Docs & Repo ↗", "https://github.com/kim40404/prove-it", false]
      ]
    },
    "api-qa": {
      kicker: "DEVELOPER VELOCITY TOOLING",
      title: "api-anything (9 ms SDK) & qa-anything (Spec.ts)",
      shot: "assets/api-anything-sol.jpg",
      desc: "Two zero-dependency developer CLIs: api-anything compiles browser HAR traces into zero-secret TypeScript/Python SDKs & write-gated MCP servers in 60 seconds; qa-anything fuzzes web apps with 0-FP DOM XSS canaries and emits Playwright tests.",
      links: [
        ["api-anything Repo ↗", "https://github.com/kim40404/api-anything", true],
        ["qa-anything Repo ↗", "https://github.com/kim40404/qa-anything", false]
      ]
    },
    "hf-dataset": {
      kicker: "OPEN DATA & SEARCH ML STARTER",
      title: "ID–EN Agentic Dataset (2.1K+ DLs) & FlyRank 79M",
      shot: "assets/huggingface-800.webp",
      desc: "Authored the 1,182-pair Polars-validated Indonesian–English Agentic AI instruction dataset on Hugging Face (2,100+ downloads), paired with the FlyRank ~79M-row DuckDB search ML starter repo (0.24 → 0.74 Precision@50) and DEV.to articles.",
      links: [
        ["Hugging Face Dataset ↗", "https://huggingface.co/datasets/Kimsang766/agentic-ai-instructions-id-en-cleaned", true],
        ["DEV.to Engineering Guides ↗", "https://dev.to/kimsang766", false]
      ]
    },
    "partner-apps": {
      kicker: "PARTNER LAUNCHES & #BUILDINPUBLIC",
      title: "BangunWeb Film, CiteReady & remake-anything",
      shot: "assets/citeready-live-800.webp",
      desc: "End-to-end commercial launch film for BangunWeb (23.8K+ views), public engineering case study scaling an AI web app to 120+ users in <24h on $0 budget, $0 local-Ollama CiteReady GEO auditor, and remake-anything (91/100 video-to-Remotion compiler).",
      links: [
        ["CiteReady Live App ↗", "https://cite-ready.vercel.app", true],
        ["<24h Case Study Article ↗", "https://www.linkedin.com/feed/update/urn:li:activity:7502761782755786752/", false],
        ["remake-anything 6-Axis Demo ↗", "https://kimsang-agent-suite.vercel.app/demos/remake-score.html", false]
      ]
    },
    "talk-security": {
      kicker: "HANDS-ON WORKSHOP · 60–90 MIN (EN / ID)",
      title: "Hardening Coding Agents & MCP Servers",
      shot: "assets/agentwall-sol.jpg",
      desc: "Attendees exploit a vulnerable coding agent via SKILL.md prompt injection, inspect JSON-RPC stdio MCP traffic, and deploy 0.06 ms PreToolUse/PostToolUse hooks plus SARIF 2.1.0 pull-request security gates.",
      links: [["Book Workshop via Email →", "mailto:kimsilalahi@gmail.com?subject=Workshop%3A%20Hardening%20AI%20Agents", true]]
    },
    "talk-evals": {
      kicker: "CONFERENCE KEYNOTE · 30 MIN (EN / ID)",
      title: "Stop Vibe-Checking Skills: Git-Worktree Evals",
      shot: "assets/prove-it-sol.jpg",
      desc: "A practical engineering talk on mining real repository bugfix commits into leak-proof A/B skill evaluations inside ephemeral git worktrees with 95% bootstrap confidence intervals.",
      links: [["Invite Keynote via Email →", "mailto:kimsilalahi@gmail.com?subject=Talk%3A%20Git-Worktree%20Evals", true]]
    },
    "talk-video": {
      kicker: "DEVREL CREATOR LAB · 45 MIN (EN / ID)",
      title: "Code-Driven Dev Video: 0 to 860K+ Views",
      shot: "assets/remake-anything-sol.jpg",
      desc: "Behind-the-scenes breakdown of compiling 60fps developer tutorials from TypeScript, Playwright, Remotion, and word-synced ElevenLabs voiceover—turning changelogs into viral technical storytelling.",
      links: [["Invite DevRel Lab via Email →", "mailto:kimsilalahi@gmail.com?subject=Lab%3A%20Code-Driven%20Dev%20Video", true]]
    }
  };

  const sheet = document.getElementById("detail-sheet");
  const backdrop = document.getElementById("sheet-backdrop");
  const sheetClose = document.getElementById("sheet-close");
  const sheetKicker = document.getElementById("sheet-kicker");
  const itemBody = document.getElementById("sheet-item-body");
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

  function openItem(id) {
    const it = ITEMS[id];
    if (!it || !itemBody || !dossierBody) return;
    if (sheetKicker) sheetKicker.textContent = it.kicker;
    dossierBody.hidden = true;
    itemBody.hidden = false;
    const linksHtml = (it.links || [])
      .map(([lbl, url, pri]) => `<a class="${pri ? "ed-btn-primary" : "ed-btn-secondary"}" href="${url}" target="${url.startsWith("mailto:") ? "_self" : "_blank"}" rel="noopener">${lbl}</a>`)
      .join("");
    itemBody.innerHTML = `
      <img class="sheet-shot" src="${it.shot}" alt="${it.title}" />
      <h3 class="sheet-title">${it.title}</h3>
      <p class="sheet-sub">${it.desc}</p>
      <div style="margin-top:22px;display:flex;gap:10px;flex-wrap:wrap;">${linksHtml}</div>
    `;
    itemBody.scrollTop = 0;
    openSheet();
  }

  document.querySelectorAll("[data-item-id]").forEach((el) => {
    const id = el.getAttribute("data-item-id");
    el.addEventListener("click", () => openItem(id));
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openItem(id);
      }
    });
  });

  function openDossier(tabKey) {
    if (!itemBody || !dossierBody) return;
    if (sheetKicker) sheetKicker.textContent = "VERIFIED DEVREL & EDUCATOR DOSSIER";
    itemBody.hidden = true;
    dossierBody.hidden = false;
    const key = tabKey || "track";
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
})();
