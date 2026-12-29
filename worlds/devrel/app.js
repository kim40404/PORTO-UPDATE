/* ==========================================================================
   Kimsang Silalahi — AI Developer Advocate (Awwwards Full-Motion Engine)
   Lenis + GSAP ScrollTrigger + 60fps Audio/Adoption Waveform Canvas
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

  // 1. Lenis + GSAP ScrollTrigger + Triad Zero-Idle-CPU Lifecycle
  const inIframe = window.parent && window.parent !== window;
  let worldPaused = false;
  let triadMotionOn = !prefersReduced;
  const resumeCallbacks = [];
  let lenis = null;

  if (typeof window.Lenis !== "undefined" && !prefersReduced) {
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
    gsap.fromTo(".hero .line", { yPercent: 112 }, { yPercent: 0, duration: 1.05, stagger: 0.09, ease: "power4.out" });
    gsap.fromTo("[data-fade]", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.85, stagger: 0.07, delay: 0.14, ease: "power3.out" });
  }
  runHeroEntrance();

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

  const scrollProg = document.getElementById("scroll-progress");
  window.addEventListener("scroll", () => {
    if (!scrollProg) return;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    scrollProg.style.width = Math.min(100, (window.scrollY / max) * 100).toFixed(2) + "%";
  }, { passive: true });

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      const targetSel = link.getAttribute("href");
      if (!targetSel || targetSel === "#") return;
      const targetEl = document.querySelector(targetSel);
      if (!targetEl) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(targetEl, { offset: -64 });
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
          start: "top 86%",
          once: true,
          onEnter: () => {
            const obj = { v: 0 };
            gsap.to(obj, {
              v: target,
              duration: 1.4,
              ease: "power3.out",
              onUpdate: () => (el.textContent = prefix + obj.v.toFixed(decimals) + suffix)
            });
          }
        });
      });
    }
  }

  // 2. Velocity Marquee (Suspends completely when iframe is hidden!)
  const track = document.getElementById("ticker-track");
  if (track && !prefersReduced) {
    let x = 0;
    let marqueeRunning = false;
    function step() {
      if (worldPaused) {
        marqueeRunning = false;
        return;
      }
      if (triadMotionOn) {
        const v = lenis ? Math.min(3.2, Math.abs(lenis.velocity || 0) * 0.04) : 0;
        x -= 0.6 + v;
        const half = track.scrollWidth / 2;
        if (half > 0 && Math.abs(x) >= half) x = 0;
        track.style.transform = `translate3d(${x}px,0,0)`;
      }
      requestAnimationFrame(step);
    }
    function startMarquee() {
      if (!marqueeRunning && !worldPaused) {
        marqueeRunning = true;
        requestAnimationFrame(step);
      }
    }
    resumeCallbacks.push(startMarquee);
    startMarquee();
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
      btn.style.transform = `translate(${(e.clientX - (r.left + r.width / 2)) * 0.2}px, ${(e.clientY - (r.top + r.height / 2)) * 0.2}px)`;
    });
    btn.addEventListener("mouseleave", () => (btn.style.transform = "translate(0,0)"));
  });

  // 4. Hero 1080p Voiced Tutorial Switcher + 60fps Jade Waveform Canvas
  const VIDEOS = [
    { src: "assets/agentwall-motion.mp4", poster: "assets/agentwall-sol.jpg", cmd: "npx -y agentwall-cli install", title: "01 · Agent Security in 0.06 ms (0:39)" },
    { src: "assets/prove-it-motion.mp4", poster: "assets/prove-it-sol.jpg", cmd: 'npx -y prove-it-cli init --from-git 5', title: "02 · Honest Git-Worktree Evals (0:44)" },
    { src: "assets/api-anything-motion.mp4", poster: "assets/api-anything-sol.jpg", cmd: "npx -y api-anything-cli compile session.har", title: "03 · 60s HAR → SDK & Safe MCP (0:43)" },
    { src: "assets/remake-anything-motion.mp4", poster: "assets/remake-anything-sol.jpg", cmd: "npx -y remake-anything analyze ref.mp4", title: "04 · Video → Remotion TSX (0:43)" },
    { src: "assets/intro-doodle.mp4", poster: "assets/frame_intro.jpg", cmd: "open https://www.tiktok.com/@fable6_", title: "05 · High-Retention Educator Hook (0:34)" }
  ];

  const vid = document.getElementById("hero-video");
  const cmdText = document.getElementById("stage-cmd");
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
    function resizeWave() {
      const r = waveCanvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.innerWidth < 768 ? 1.5 : 1.75, window.devicePixelRatio || 1);
      waveCanvas.width = Math.max(1, Math.round(r.width * dpr));
      waveCanvas.height = Math.max(1, Math.round(r.height * dpr));
      wctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resizeWave();
    window.addEventListener("resize", resizeWave);

    let waveRunning = false;
    function drawWave() {
      if (worldPaused) {
        waveRunning = false;
        return;
      }
      if (triadMotionOn) wt += vid && !vid.paused ? 0.14 : 0.045;
      const rw = waveCanvas.parentElement.clientWidth;
      const rh = waveCanvas.parentElement.clientHeight;
      wctx.clearRect(0, 0, rw, rh);
      const bars = Math.floor(rw / 8);
      for (let i = 0; i < bars; i++) {
        const amp = (Math.sin(i * 0.28 + wt) * 0.5 + 0.5) * (Math.cos(i * 0.11 - wt * 0.7) * 0.5 + 0.5);
        const bh = Math.max(4, amp * (rh - 12));
        wctx.fillStyle = i % 9 === 0 ? "#E2C064" : "#F5F5F7";
        wctx.globalAlpha = 0.4 + amp * 0.58;
        wctx.fillRect(i * 8 + 4, (rh - bh) / 2, 3, bh);
      }
      wctx.globalAlpha = 1;
      if (!prefersReduced) requestAnimationFrame(drawWave);
      else waveRunning = false;
    }
    function startWave() {
      resizeWave();
      if (!waveRunning && !worldPaused) {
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

  // 6. Quickstart Accordion Rows & 4-Tab DevRel Dossier Switcher
  document.querySelectorAll(".q-item").forEach((item) => {
    const btn = item.querySelector(".q-btn");
    if (btn) {
      btn.addEventListener("click", () => {
        item.classList.toggle("is-open");
        if (window.ScrollTrigger) setTimeout(() => window.ScrollTrigger.refresh(), 120);
      });
    }
  });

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
})();
