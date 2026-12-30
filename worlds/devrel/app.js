/* ==========================================================================
   Kimsang Silalahi — AI Developer Advocate (Awwwards Broadsheet Engine v19)
   Lenis + GSAP ScrollTrigger + Bottom Dock ScrollSpy + 60fps Gold Waveform
   ========================================================================== */

(function () {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const root = document.documentElement;
  const themeBtn = document.getElementById("theme-toggle");
  let manualTheme = false;

  function applyTheme(t) {
    root.setAttribute("data-theme", t);
    if (themeBtn) themeBtn.textContent = t === "dark" ? "Light" : "Dark";
  }
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      manualTheme = true;
      applyTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark");
    });
  }

  // 1. Lenis (Desktop fine pointer only; starts dormant when pre-mounted inside Triad iframe!)
  const inIframe = window.parent && window.parent !== window;
  const isCoarse = window.matchMedia("(pointer: coarse)").matches;
  let worldPaused = inIframe;
  let triadMotionOn = !prefersReduced;
  const resumeCallbacks = [];
  let lenis = null;

  if (inIframe) {
    const st = document.createElement("style");
    st.textContent = `
      @media (hover: hover) and (pointer: fine) {
        html, body, *, a, button { cursor: none !important; }
        .triad-oopif-cursor {
          position: fixed; top: 0; left: 0; width: 24px; height: 24px;
          margin-left: -12px; margin-top: -12px; border-radius: 50%;
          border: 1.75px solid #FFFFFF; box-shadow: 0 0 0 1px rgba(0,0,0,0.58);
          background: rgba(255,255,255,0.04); pointer-events: none; z-index: 99999;
          opacity: 0; transform: translate3d(-100px,-100px,0);
          will-change: transform, width, height, opacity;
          transition: width 0.22s cubic-bezier(0.16,1,0.3,1), height 0.22s cubic-bezier(0.16,1,0.3,1), margin 0.22s cubic-bezier(0.16,1,0.3,1), opacity 0.15s ease, background-color 0.2s ease;
        }
        .triad-oopif-cursor.is-vis { opacity: 1; }
        .triad-oopif-cursor.is-hover { width: 42px; height: 42px; margin-left: -21px; margin-top: -21px; background: rgba(255,255,255,0.12); }
        .triad-oopif-cursor.is-down { width: 16px !important; height: 16px !important; margin-left: -8px !important; margin-top: -8px !important; background: rgba(255,255,255,0.72); }
      }
      @media (pointer: coarse) { .triad-oopif-cursor { display: none !important; } }
      .cursor-dot, .cursor-ring, #cursor-dot, #cursor-ring { display: none !important; }
      footer.footer { padding-bottom: 92px !important; }
    `;
    document.head.appendChild(st);
    if (!isCoarse) {
      const ec = document.createElement("div");
      ec.className = "triad-oopif-cursor";
      ec.setAttribute("aria-hidden", "true");
      document.body.appendChild(ec);
      window.addEventListener("pointermove", (e) => {
        ec.classList.add("is-vis");
        ec.style.transform = `translate3d(${e.clientX.toFixed(1)}px, ${e.clientY.toFixed(1)}px, 0)`;
        const hit = e.target && e.target.closest && e.target.closest("a, button, video, [role='button'], [role='tab'], summary");
        ec.classList.toggle("is-hover", Boolean(hit));
      }, { passive: true });
      document.addEventListener("mouseleave", () => ec.classList.remove("is-vis"), { passive: true });
      window.addEventListener("pointerdown", () => ec.classList.add("is-down"), { passive: true });
      window.addEventListener("pointerup", () => ec.classList.remove("is-down"), { passive: true });
    }
    const postClick = (e) => {
      const hit = e.target && e.target.closest && e.target.closest("a, button, [role='button'], [role='tab'], summary");
      if (hit && !hit.hasAttribute("data-triad-jump")) {
        window.parent.postMessage({ type: "TRIAD_UI_CLICK" }, "*");
      }
    };
    window.addEventListener("pointerdown", postClick, { capture: true, passive: true });
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") window.parent.postMessage({ type: "TRIAD_ESC_KEY" }, "*");
      else if (e.key === "Enter" || e.key === " ") postClick(e);
    }, { capture: true });
  } else {
    let sCtx = null, lastClickAt = 0;
    const playUiTap = (isJump) => {
      const nowMs = performance.now();
      if (nowMs - lastClickAt < 42) return;
      lastClickAt = nowMs;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!sCtx) {
        try { sCtx = new AC({ latencyHint: "interactive" }); } catch (_) { sCtx = new AC(); }
      }
      const fire = () => {
        const t = sCtx.currentTime;
        const o = sCtx.createOscillator();
        const g = sCtx.createGain();
        o.type = "sine";
        o.frequency.setValueAtTime(isJump ? 1040 : 920, t);
        o.frequency.exponentialRampToValueAtTime(isJump ? 410 : 380, t + 0.036);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.095, t + 0.003);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.046);
        o.connect(g);
        g.connect(sCtx.destination);
        o.start(t);
        o.stop(t + 0.05);
      };
      if (sCtx.state === "running") fire();
      else sCtx.resume().then(fire).catch(() => {});
    };
    const onAct = (e) => {
      const hit = e.target && e.target.closest && e.target.closest("a, button, [role='button'], [role='tab'], summary");
      if (hit) playUiTap(hit.hasAttribute("data-triad-jump"));
    };
    window.addEventListener("pointerdown", onAct, { capture: true, passive: true });
    window.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") onAct(e); }, { capture: true });
  }

  if (typeof window.Lenis !== "undefined" && !prefersReduced && !isCoarse) {
    lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true });
    if (typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined") {
      window.gsap.registerPlugin(window.ScrollTrigger);
      lenis.on("scroll", window.ScrollTrigger.update);
      window.gsap.ticker.add((time) => {
        if (!worldPaused) lenis.raf(time * 1000);
      });
      window.gsap.ticker.lagSmoothing(0);
    }
  }

  function runHeroEntrance() {
    if (typeof window.gsap === "undefined" || prefersReduced) return;
    const gsap = window.gsap;
    gsap.killTweensOf([".hero .line", "[data-fade]"]);
    gsap.fromTo(".hero .line", { yPercent: 112 }, { yPercent: 0, duration: 1.0, stagger: 0.08, ease: "power4.out" });
    gsap.fromTo("[data-fade]", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.06, delay: 0.12, ease: "power3.out" });
  }
  if (!inIframe) runHeroEntrance();

  function setWorldPaused(paused) {
    const next = Boolean(paused);
    if (worldPaused === next) return;
    worldPaused = next;
    if (worldPaused) {
      if (lenis && typeof lenis.stop === "function") lenis.stop();
    } else {
      if (lenis && typeof lenis.start === "function") lenis.start();
      resumeCallbacks.forEach((fn) => fn());
    }
  }

  window.addEventListener("message", (ev) => {
    if (!ev.data || typeof ev.data !== "object") return;
    if (ev.data.type === "TRIAD_WORLD_PAUSE") {
      setWorldPaused(true);
    } else if (ev.data.type === "TRIAD_WORLD_ENTER") {
      if (typeof ev.data.motionEnabled === "boolean") triadMotionOn = ev.data.motionEnabled;
      setWorldPaused(false);
      if (triadMotionOn) runHeroEntrance();
      if (window.ScrollTrigger) setTimeout(() => window.ScrollTrigger.refresh(), 120);
    } else if (ev.data.type === "TRIAD_SET_MOTION") {
      triadMotionOn = Boolean(ev.data.enabled);
    }
  });

  document.querySelectorAll("[data-triad-jump]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("data-triad-jump");
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: "TRIAD_SWITCH_WORLD", target }, "*");
      } else {
        const slugMap = { "applied-ai": "#ai-engineer", "devrel": "#ai-developer-advocate", "creative-tech": "#ai-creative-technologies" };
        window.location.href = target === "hub" ? "https://kimsilalahi.vercel.app/" : "https://kimsilalahi.vercel.app/" + (slugMap[target] || "");
      }
    });
  });

  // 2. Bottom Chapter Dock Progress & ScrollSpy
  const scrollProg = document.getElementById("scroll-progress");
  window.addEventListener("scroll", () => {
    if (!scrollProg) return;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    scrollProg.style.width = Math.min(100, (window.scrollY / max) * 100).toFixed(2) + "%";
  }, { passive: true });

  const spyLinks = Array.from(document.querySelectorAll(".dock-link[data-spy]"));
  if (spyLinks.length && typeof window.IntersectionObserver === "function") {
    const activateSpy = (id) => {
      spyLinks.forEach((lnk) => lnk.classList.toggle("is-active", lnk.getAttribute("data-spy") === id));
    };
    const spyObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && entry.target.id) activateSpy(entry.target.id);
      });
    }, { rootMargin: "-32% 0px -52% 0px", threshold: 0 });
    ["top", "dx", "quickstarts", "talks", "contact"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) spyObserver.observe(el);
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      const targetSel = link.getAttribute("href");
      if (!targetSel || targetSel === "#") return;
      const targetEl = document.querySelector(targetSel);
      if (!targetEl) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(targetEl, { offset: -20 });
      else targetEl.scrollIntoView({ behavior: "smooth" });
    });
  });

  if (typeof window.gsap !== "undefined" && !prefersReduced) {
    const gsap = window.gsap;
    if (typeof window.ScrollTrigger !== "undefined") {
      const ScrollTrigger = window.ScrollTrigger;
      document.querySelectorAll("[data-bg]").forEach((sec) => {
        ScrollTrigger.create({
          trigger: sec,
          start: "top 52%",
          end: "bottom 52%",
          onToggle: (self) => {
            if (self.isActive && !manualTheme) applyTheme(sec.getAttribute("data-bg") || "dark");
          }
        });
      });

      document.querySelectorAll("[data-count]").forEach((el) => {
        const target = parseFloat(el.getAttribute("data-count") || "0");
        const decimals = Number(el.getAttribute("data-decimals") || "0");
        const suffix = el.getAttribute("data-suffix") || "";
        const prefix = el.getAttribute("data-prefix") || "";
        ScrollTrigger.create({
          trigger: el,
          start: "top 90%",
          once: true,
          onEnter: () => {
            const obj = { v: 0 };
            gsap.to(obj, {
              v: target,
              duration: 1.35,
              ease: "power3.out",
              onUpdate: () => {
                const formatted = decimals > 0 ? obj.v.toFixed(decimals) : Math.round(obj.v).toLocaleString("en-US");
                el.textContent = prefix + formatted + suffix;
              }
            });
          }
        });
      });
    }
  }

  // 3. Custom Cursor (Standalone only) + Magnetic CTAs
  const ring = document.getElementById("cursor-ring");
  if (!inIframe && window.matchMedia("(hover: hover) and (pointer: fine)").matches && ring) {
    let rx = -100, ry = -100, tx = -100, ty = -100;
    window.addEventListener("mousemove", (e) => { tx = e.clientX; ty = e.clientY; }, { passive: true });
    (function loop() {
      rx += (tx - rx) * 0.2; ry += (ty - ry) * 0.2;
      ring.style.left = rx + "px"; ring.style.top = ry + "px";
      requestAnimationFrame(loop);
    })();
    document.querySelectorAll("a, button").forEach((el) => {
      el.addEventListener("mouseenter", () => ring.classList.add("is-hover"));
      el.addEventListener("mouseleave", () => ring.classList.remove("is-hover"));
    });
  }
  document.querySelectorAll("[data-magnetic]").forEach((btn) => {
    btn.addEventListener("mousemove", (e) => {
      const r = btn.getBoundingClientRect();
      btn.style.transform = `translate(${(e.clientX - (r.left + r.width / 2)) * 0.18}px, ${(e.clientY - (r.top + r.height / 2)) * 0.18}px)`;
    });
    btn.addEventListener("mouseleave", () => (btn.style.transform = "translate(0,0)"));
  });

  // 4. Media-Left 1080p Voiced Broadcast Switcher + 60fps Gold/Ivory Waveform Canvas
  const VIDEOS = [
    { src: "assets/agentwall-motion.mp4", poster: "assets/agentwall-sol.jpg", cmd: "npx -y agentwall-cli install", ep: "EP 01 / 05 · 0:39" },
    { src: "assets/prove-it-motion.mp4", poster: "assets/prove-it-sol.jpg", cmd: "npx -y prove-it-cli init --from-git 5", ep: "EP 02 / 05 · 0:44" },
    { src: "assets/api-anything-motion.mp4", poster: "assets/api-anything-sol.jpg", cmd: "npx -y api-anything-cli compile session.har", ep: "EP 03 / 05 · 0:43" },
    { src: "assets/remake-anything-motion.mp4", poster: "assets/remake-anything-sol.jpg", cmd: "npx -y remake-anything analyze ref.mp4", ep: "EP 04 / 05 · 0:43" },
    { src: "assets/intro-doodle.mp4", poster: "assets/frame_intro.jpg", cmd: "open https://www.tiktok.com/@fable6_", ep: "EP 05 / 05 · 0:34" }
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
      const c = copyStageBtn.getAttribute("data-cmd") || "npx -y agentwall-cli install";
      navigator.clipboard.writeText(c).then(() => {
        copyStageBtn.textContent = "COPIED ✓";
        setTimeout(() => (copyStageBtn.textContent = "COPY NPX"), 1400);
      });
    });
  }

  const waveCanvas = document.getElementById("wave-canvas");
  if (waveCanvas) {
    const wctx = waveCanvas.getContext("2d");
    let wt = 0;
    let waveW = 300;
    let waveH = 44;
    let waveInView = true;
    function resizeWave() {
      const r = waveCanvas.parentElement.getBoundingClientRect();
      waveW = Math.max(1, r.width);
      waveH = Math.max(1, r.height);
      const dpr = Math.min(window.innerWidth < 768 ? 1.25 : 1.5, window.devicePixelRatio || 1);
      waveCanvas.width = Math.max(1, Math.round(waveW * dpr));
      waveCanvas.height = Math.max(1, Math.round(waveH * dpr));
      wctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resizeWave();
    window.addEventListener("resize", resizeWave, { passive: true });

    let waveRunning = false;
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
      if (worldPaused || !waveInView) {
        waveRunning = false;
        return;
      }
      if (triadMotionOn) wt += vid && !vid.paused ? 0.14 : 0.045;
      wctx.clearRect(0, 0, waveW, waveH);
      const bars = Math.floor(waveW / 7);
      for (let i = 0; i < bars; i++) {
        const amp = (Math.sin(i * 0.28 + wt) * 0.5 + 0.5) * (Math.cos(i * 0.11 - wt * 0.7) * 0.5 + 0.5);
        const bh = Math.max(3, amp * (waveH - 10));
        wctx.fillStyle = i % 7 === 0 ? "#E2C064" : "#F5F5F7";
        wctx.globalAlpha = 0.36 + amp * 0.6;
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
        drawWave();
      }
    }
    resumeCallbacks.push(startWave);
    startWave();
  }

  // 5. 5-Persona DX Console Switcher + Live Terminal Run Simulator
  const DX = {
    prompt: {
      head: "PATH 01 // 1-SENTENCE AGENT PROMPT (SKILL.MD)",
      code: `"Install agentwall on this repository so every PreToolUse bash call and stdio MCP response is scanned for .env and API secrets, then run the self-test suite."`,
      out: "✓ Hook registered in .claude/settings.json (0.06 ms median latency)\n✓ Self-test passed: 104 / 104 exfiltration & redaction vectors blocked"
    },
    mcp: {
      head: "PATH 02 // 1-LINE STDIO MCP SERVER (.MCP.JSON)",
      code: `{\n  "mcpServers": {\n    "agentwall": { "command": "npx", "args": ["-y", "agentwall-cli", "mcp"] },\n    "prove-it":  { "command": "npx", "args": ["-y", "prove-it-cli", "mcp"] }\n  }\n}`,
      out: "✓ Stdio JSON-RPC handshake ready · 0 runtime npm dependencies\n✓ Glama.ai schema validated · Write mutations safely env-gated"
    },
    cli: {
      head: "PATH 03 // ZERO-DEPENDENCY GUIDED NPX WIZARD",
      code: `$ npx -y qa-anything http://localhost:3000 --synthesize\n✓ Crawled 14 routes · Fuzzed 6 forms (0-FP live DOM XSS canary)\n✓ Emitted: qa-report.html · qa-results.sarif · qa-anything.spec.ts`,
      out: "✓ Synthesized 8 reproducible Playwright tests in ./tests/qa-anything.spec.ts\n✓ Layout overflow & WCAG contrast audit: 1280px PASS · 390px PASS"
    },
    ci: {
      head: "PATH 04 // 3-LINE GITHUB ACTION PR GATE",
      code: `- name: Audit Agent Skills & Benchmarks\n  run: |\n    npx -y agentwall-cli scan ./skills --format sarif > agentwall.sarif\n    npx -y prove-it-cli verify --ci --confidence 0.95`,
      out: "✓ Uploaded agentwall.sarif (0 prompt-injection findings)\n✓ prove-it 95% Bootstrap CI: +38.0 pts lift [p < 0.01] → VERDICT: PROVEN"
    },
    bilingual: {
      head: "PATH 05 // BILINGUAL EN (C1) & ID DEVELOPER REACH",
      code: `from datasets import load_dataset\nds = load_dataset("Kimsang766/agentic-ai-instructions-id-en-cleaned")\nprint(len(ds["train"]), "Polars-validated EN/ID agent tool-use pairs")`,
      out: "✓ Loaded 1,182 clean bilingual instruction pairs (2,100+ HF Hub downloads)\n✓ Paired with ~860K+ EN/ID short-form video tutorials & DEV.to guides"
    }
  };

  let currentDxKey = "prompt";
  const dxHead = document.getElementById("dx-head");
  const dxCode = document.getElementById("dx-code");
  const dxSimOut = document.getElementById("dx-sim-out");
  const dxRun = document.getElementById("dx-run");

  document.querySelectorAll(".dx-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      const k = pill.getAttribute("data-dx");
      if (!DX[k]) return;
      currentDxKey = k;
      document.querySelectorAll(".dx-pill").forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      if (dxSimOut) dxSimOut.classList.remove("is-open");
      if (dxHead) dxHead.textContent = DX[k].head;
      if (dxCode) {
        if (window.gsap && !prefersReduced) {
          window.gsap.fromTo(dxCode, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.28 });
        }
        dxCode.textContent = DX[k].code;
      }
    });
  });

  if (dxRun && dxSimOut) {
    dxRun.addEventListener("click", () => {
      const item = DX[currentDxKey];
      if (!item) return;
      dxSimOut.textContent = "Running verification...";
      dxSimOut.classList.add("is-open");
      setTimeout(() => {
        dxSimOut.textContent = item.out;
      }, 220);
    });
  }

  const dxCopy = document.getElementById("dx-copy");
  if (dxCopy && dxCode) {
    dxCopy.addEventListener("click", () => {
      navigator.clipboard.writeText(dxCode.textContent.trim()).then(() => {
        dxCopy.textContent = "COPIED ✓";
        setTimeout(() => (dxCopy.textContent = "COPY"), 1400);
      });
    });
  }

  // 6. Quickstart Accordion Rows & Collapsible DevRel Dossier Vault
  document.querySelectorAll(".q-item").forEach((item) => {
    const btn = item.querySelector(".q-btn");
    if (btn) {
      btn.addEventListener("click", () => {
        const open = item.classList.toggle("is-open");
        btn.setAttribute("aria-expanded", open ? "true" : "false");
        const pill = btn.querySelector(".q-detail-pill");
        if (pill) pill.textContent = open ? "Close −" : "Detail +";
        if (window.ScrollTrigger) setTimeout(() => window.ScrollTrigger.refresh(), 120);
      });
    }
  });

  const drVaultBtn = document.getElementById("toggle-dr-vault");
  const drVault = document.getElementById("dr-vault");
  const drVaultLabel = document.getElementById("dr-vault-label");
  if (drVaultBtn && drVault) {
    drVaultBtn.addEventListener("click", () => {
      const collapsed = drVault.classList.toggle("is-collapsed");
      const open = !collapsed;
      drVaultBtn.setAttribute("aria-expanded", open ? "true" : "false");
      if (drVaultLabel) {
        drVaultLabel.textContent = open
          ? "− Close Full Dossier"
          : "+ Open Full Dossier (Track · 18 Certs · Press · 70+ Skills)";
      }
      if (window.ScrollTrigger) setTimeout(() => window.ScrollTrigger.refresh(), 100);
    });
  }

  document.querySelectorAll("[data-dr-tab]").forEach((tab) => {
    tab.addEventListener("click", () => {
      const key = tab.getAttribute("data-dr-tab");
      document.querySelectorAll("[data-dr-tab]").forEach((b) => b.classList.toggle("active", b === tab));
      document.querySelectorAll("[data-dr-pane]").forEach((p) => {
        p.classList.toggle("is-active", p.getAttribute("data-dr-pane") === key);
      });
      if (window.ScrollTrigger) setTimeout(() => window.ScrollTrigger.refresh(), 80);
    });
  });

  document.querySelectorAll("details.mini-fold").forEach((det) => {
    const sum = det.querySelector("summary");
    if (!sum) return;
    const orig = sum.textContent;
    det.addEventListener("toggle", () => {
      sum.textContent = det.open ? "Close −" : orig;
      if (window.ScrollTrigger) setTimeout(() => window.ScrollTrigger.refresh(), 80);
    });
  });
})();
