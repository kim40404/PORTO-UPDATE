/* ==========================================================================
   Kimsang Silalahi — AI Creative Technologist (Awwwards Cinema Monograph v19)
   Lenis + GSAP ScrollTrigger + Vertical Film Scrubber + 60fps Timecode + Split Slider
   ========================================================================== */

(function () {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const root = document.documentElement;
  const themeBtn = document.getElementById("theme-toggle");
  let manualLock = false;

  function setTheme(t) {
    root.setAttribute("data-theme", t);
    if (themeBtn) themeBtn.textContent = t === "cinema" ? "Paper" : "Cinema";
  }
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      manualLock = true;
      setTheme(root.getAttribute("data-theme") === "cinema" ? "paper" : "cinema");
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
      footer.footer { padding-bottom: 84px !important; }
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
        const hit = e.target && e.target.closest && e.target.closest("a, button, video, [role='button'], [role='tab'], [role='slider'], summary");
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
    gsap.fromTo("[data-fade]", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.82, stagger: 0.06, delay: 0.12, ease: "power3.out" });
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

  // 2. Vertical Film-Frame Scrubber Progress & ScrollSpy
  const scrollProg = document.getElementById("scroll-progress");
  window.addEventListener("scroll", () => {
    if (!scrollProg) return;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    scrollProg.style.height = Math.min(100, (window.scrollY / max) * 100).toFixed(2) + "%";
  }, { passive: true });

  const scrubberTicks = Array.from(document.querySelectorAll(".scrubber-tick[data-spy]"));
  if (scrubberTicks.length && typeof window.IntersectionObserver === "function") {
    const activateFrame = (id) => {
      scrubberTicks.forEach((t) => t.classList.toggle("is-active", t.getAttribute("data-spy") === id));
    };
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && entry.target.id) activateFrame(entry.target.id);
      });
    }, { rootMargin: "-30% 0px -52% 0px", threshold: 0 });
    ["top", "craft", "works", "studio-dossier", "contact"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      const targetSel = link.getAttribute("href");
      if (!targetSel || targetSel === "#") return;
      const targetEl = document.querySelector(targetSel);
      if (!targetEl) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(targetEl, { offset: -24 });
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
            if (self.isActive && !manualLock) setTheme(sec.getAttribute("data-bg") || "cinema");
          }
        });
      });

      document.querySelectorAll("[data-count]").forEach((el) => {
        const target = parseFloat(el.getAttribute("data-count") || "0");
        const prefix = el.getAttribute("data-prefix") || "";
        const suffix = el.getAttribute("data-suffix") || "";
        ScrollTrigger.create({
          trigger: el,
          start: "top 90%",
          once: true,
          onEnter: () => {
            const obj = { v: 0 };
            gsap.to(obj, {
              v: target,
              duration: 1.3,
              ease: "power3.out",
              onUpdate: () => (el.textContent = prefix + Math.round(obj.v) + suffix)
            });
          }
        });
      });
    }
  }

  // 3. Cursor (Standalone only) + Magnetic CTAs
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

  // 4. Centerpiece Widescreen 1080p Cinema Theater + Live 60fps Timecode HUD (7 Real 1080p Reels!)
  const REELS = [
    { src: "assets/Kimsang_Silalahi_Showreel_2026.mp4", poster: "assets/frame_75_a.jpg", label: "01 · 75s Studio Master — Voiceover, Background Music & SFX (1:15 · 1080p 60fps)" },
    { src: "assets/kimsang-60-bgm.mp4", poster: "assets/frame_60_bgm.jpg", label: "02 · 60s Kinetic Portfolio Showreel — Electronic BGM & Beat SFX (1:00 · 1080p 60fps)" },
    { src: "assets/remake-anything-motion.mp4", poster: "assets/remake-anything-sol.jpg", label: "03 · remake-anything Launch Film — Perceptual Video Engine (0:43)" },
    { src: "assets/agentwall-motion.mp4", poster: "assets/agentwall-poster.png", label: "04 · agentwall Launch Film — Kinetic Dark Terminal (0:39)" },
    { src: "assets/prove-it-motion.mp4", poster: "assets/prove-it-poster.png", label: "05 · prove-it Launch Film — Git-Worktree CI Animation (0:44)" },
    { src: "assets/api-anything-motion.mp4", poster: "assets/api-anything-poster.png", label: "06 · api-anything Launch Film — 9 ms HAR-to-SDK Compiler (0:43)" },
    { src: "assets/intro-doodle.mp4", poster: "assets/frame_intro.jpg", label: "07 · Animated 2D Doodle Character Intro (0:34)" }
  ];

  const player = document.getElementById("cinema-video");
  const reelCaption = document.getElementById("reel-caption");
  const reelDl = document.getElementById("reel-dl");
  const tcEl = document.getElementById("live-tc");

  function selectReel(idx, autoPlay) {
    const r = REELS[idx];
    if (!r) return;
    document.querySelectorAll(".r-tab").forEach((t) => {
      t.classList.toggle("active", Number(t.getAttribute("data-idx")) === idx);
    });
    if (player) {
      player.pause();
      player.poster = r.poster;
      player.src = r.src;
      player.load();
      if (autoPlay) player.play().catch(() => {});
    }
    if (reelCaption) reelCaption.textContent = r.label;
    if (reelDl) reelDl.setAttribute("href", r.src);
  }

  document.querySelectorAll(".r-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      selectReel(Number(tab.getAttribute("data-idx") || 0), false);
    });
  });

  // Click any 35mm Contact-Sheet Poster to load & play straight in the 1080p Cinema Theater!
  document.querySelectorAll("[data-play-reel]").forEach((card) => {
    card.addEventListener("click", () => {
      const idx = Number(card.getAttribute("data-play-reel") || 0);
      selectReel(idx, true);
      const topEl = document.getElementById("top");
      if (topEl) {
        if (lenis) lenis.scrollTo(topEl, { offset: 0 });
        else topEl.scrollIntoView({ behavior: "smooth" });
      }
    });
  });

  if (tcEl && !prefersReduced) {
    let f = 0;
    setInterval(() => {
      if (worldPaused || !triadMotionOn) return;
      f = (f + 3) % 3600;
      const sec = Math.floor(f / 60);
      const fr = f % 60;
      tcEl.textContent = `00:00:${String(sec).padStart(2, "0")}:${String(fr).padStart(2, "0")}`;
    }, 50);
  }

  // 5. Interactive Code <-> 60fps Frame Split Slider (Pointer + Keyboard Accessible)
  const SHOTS = [
    {
      img: "assets/frame_75_a.jpg",
      code: `// Shot 01 · Word-Synced Editorial Typography (60.0 fps)\nexport const EditorialShot = ({ frame }) => {\n  const y = (1 - spring({ frame, fps: 60, stiffness: 140 })) * 42;\n  const word = alignElevenLabsTimestamp(frame, timings);\n\n  return (\n    <Stage paper="#F3EFE6" ink="#11100E" accent="#EE5A18">\n      <Headline y={y} active={word}>EVERY FRAME IS CODE.</Headline>\n      <BeatFoley atFrame={18} wav="shutter_48khz.wav" />\n    </Stage>\n  );\n};`
    },
    {
      img: "assets/remake-anything-sol.jpg",
      code: `// Shot 02 · remake-anything Perceptual Compiler (91/100 SSIM)\nconst cuts = detectSceneCutsFFmpeg(refClip, { threshold: 0.32 });\nconst palette = extractCielabKMeansPlusPlus(keyframes, { k: 5 });\nconst beats = detectRmsOnsets8kHz(audioTrack);\n\nemitModularRemotionProject({ cuts, palette, beats });`
    },
    {
      img: "assets/frame_75_b.jpg",
      code: `// Shot 03 · Content OS 10-Platform Fan-Out + Telegram Gate\nconst masters = await compileMultiAspect(scene, ["9:16", "4:5", "16:9"]);\nconst approved = await requestTelegramMakerChecker(masters, captions);\nif (approved) await publishTenPlatforms(masters);`
    }
  ];

  const stage = document.getElementById("compare-stage");
  const leftCode = document.getElementById("compare-left");
  const codePre = document.getElementById("compare-pre");
  const rightImg = document.getElementById("compare-img");
  const divider = document.getElementById("compare-divider");
  let currentSplit = 52;

  function setSplit(pct) {
    currentSplit = Math.max(10, Math.min(90, pct));
    if (leftCode) leftCode.style.clipPath = `inset(0 ${100 - currentSplit}% 0 0)`;
    if (divider) divider.style.left = currentSplit + "%";
    if (stage) stage.setAttribute("aria-valuenow", String(Math.round(currentSplit)));
  }

  let sliderTouched = false;
  if (stage) {
    const onMove = (clientX) => {
      sliderTouched = true;
      const r = stage.getBoundingClientRect();
      setSplit(((clientX - r.left) / r.width) * 100);
    };
    stage.addEventListener("mousemove", (e) => onMove(e.clientX));
    stage.addEventListener("touchmove", (e) => {
      if (e.touches[0]) onMove(e.touches[0].clientX);
    }, { passive: true });
    stage.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        sliderTouched = true;
        setSplit(currentSplit - 5);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        sliderTouched = true;
        setSplit(currentSplit + 5);
      }
    });

    if (!prefersReduced) {
      let demoPhase = 0;
      let splitRunning = false;
      let splitInView = true;
      if (typeof window.IntersectionObserver === "function") {
        new IntersectionObserver((entries) => {
          splitInView = Boolean(entries[0] && entries[0].isIntersecting);
          if (splitInView && !splitRunning && !worldPaused && !sliderTouched) {
            splitRunning = true;
            requestAnimationFrame(breatheSplit);
          }
        }, { threshold: 0.02 }).observe(stage);
      }
      function breatheSplit() {
        if (worldPaused || sliderTouched || !splitInView) {
          splitRunning = false;
          return;
        }
        if (triadMotionOn) {
          demoPhase += 0.02;
          setSplit(52 + Math.sin(demoPhase) * 14);
        }
        requestAnimationFrame(breatheSplit);
      }
      function startSplit() {
        if (!splitRunning && !worldPaused && !sliderTouched && splitInView) {
          splitRunning = true;
          requestAnimationFrame(breatheSplit);
        }
      }
      resumeCallbacks.push(startSplit);
      startSplit();
    }
  }

  document.querySelectorAll(".shot-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      const idx = Number(pill.getAttribute("data-shot") || 0);
      const s = SHOTS[idx];
      if (!s) return;
      document.querySelectorAll(".shot-pill").forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      if (rightImg) rightImg.src = s.img;
      if (codePre) codePre.textContent = s.code;
    });
  });

  // 6. Interactive Content OS 5-Stage Pipeline Explorer
  const COS_STAGES = [
    {
      short: "01 · Hook & Beat-Sheet (−80% Draft Time)",
      title: "STAGE 01 // TREND RESEARCH & BILINGUAL HOOK SCRIPTING",
      desc: "Turns raw engineering changelogs or brand briefs into high-retention 3-second visual hooks, beat-sheet storyboards, and channel-native EN/ID copy (cutting drafting time by 80%+).",
      meta: "INPUT: Markdown Brief / Repo Diff → OUTPUT: Timed Beat-Sheet JSON + 10 Channel Captions"
    },
    {
      short: "02 · 60.0 FPS Remotion TSX (91/100 SSIM)",
      title: "STAGE 02 // PROGRAMMATIC 60FPS REMOTION TSX COMPILATION",
      desc: "Compiles scenes from reusable kinetic typography, spring-physics UI mockups, and CIELAB perceptual color tokens—rendering deterministic 1080p 60.0 fps masters across 9:16, 4:5, and 16:9.",
      meta: "ENGINE: React + Remotion + FFmpeg · Perceptual Convergence 91/100 SSIM"
    },
    {
      short: "03 · ElevenLabs Word-Sync + 48kHz Foley",
      title: "STAGE 03 // ELEVENLABS WORD-TIMESTAMP VOICE & 48KHZ FOLEY",
      desc: "Aligns custom ElevenLabs voice synthesis at millisecond word boundaries while mixing beat-synced 48kHz mechanical shutter, whoosh, and bass foley cues straight from TypeScript.",
      meta: "AUDIO: ElevenLabs Word-Timestamps + Frame-Exact WAV Foley + Ducking BGM"
    },
    {
      short: "04 · Telegram 1-Tap Human Approval Gate",
      title: "STAGE 04 // TELEGRAM MAKER-CHECKER HUMAN APPROVAL GATE",
      desc: "Never blind-posts AI output: delivers rendered video previews, thumbnails, and platform copy to a private Telegram review bot with 1-tap Approve, Edit Caption, or Re-Render controls.",
      meta: "SAFETY: Human-in-the-Loop Maker-Checker Gate · Zero Unreviewed Posts"
    },
    {
      short: "05 · 10-Platform Native Fan-Out (~860K+ Views)",
      title: "STAGE 05 // AUTOMATED 10-PLATFORM MULTI-FORMAT FAN-OUT",
      desc: "Dispatches approved masters natively across TikTok (@fable6_ ~860K+ views), Instagram Reels, YouTube Shorts, LinkedIn, X, Threads, DEV.to, Carousels, and partner channels.",
      meta: "IMPACT: ~860K+ Organic Views · 459K Top Breakout Film · 49K+ Likes"
    }
  ];

  const cosShort = document.getElementById("cos-stage-short");
  const cosTitle = document.getElementById("cos-stage-title");
  const cosDesc = document.getElementById("cos-stage-desc");
  const cosMeta = document.getElementById("cos-stage-meta");

  document.querySelectorAll(".cos-step").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.getAttribute("data-cos") || 0);
      const st = COS_STAGES[idx];
      if (!st) return;
      document.querySelectorAll(".cos-step").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      if (cosShort) cosShort.textContent = st.short;
      if (cosTitle) cosTitle.textContent = st.title;
      if (cosDesc) cosDesc.textContent = st.desc;
      if (cosMeta) cosMeta.textContent = st.meta;
    });
  });

  // 7. Collapsible Studio Dossier Vault + 4-Tab Switcher
  const ctVaultBtn = document.getElementById("toggle-ct-vault");
  const ctVault = document.getElementById("ct-vault");
  const ctVaultLabel = document.getElementById("ct-vault-label");
  if (ctVaultBtn && ctVault) {
    ctVaultBtn.addEventListener("click", () => {
      const collapsed = ctVault.classList.toggle("is-collapsed");
      const open = !collapsed;
      ctVaultBtn.setAttribute("aria-expanded", open ? "true" : "false");
      if (ctVaultLabel) {
        ctVaultLabel.textContent = open
          ? "− Close Studio Dossier"
          : "+ Open Studio Dossier (History · Specs · 18 Certs · 70+ Tools)";
      }
      if (window.ScrollTrigger) setTimeout(() => window.ScrollTrigger.refresh(), 100);
    });
  }
  document.querySelectorAll("[data-ct-tab]").forEach((tab) => {
    tab.addEventListener("click", () => {
      const key = tab.getAttribute("data-ct-tab");
      document.querySelectorAll("[data-ct-tab]").forEach((b) => b.classList.toggle("active", b === tab));
      document.querySelectorAll("[data-ct-pane]").forEach((p) => {
        p.classList.toggle("is-active", p.getAttribute("data-ct-pane") === key);
      });
      if (window.ScrollTrigger) setTimeout(() => window.ScrollTrigger.refresh(), 80);
    });
  });

  document.querySelectorAll("details.plate-fold").forEach((det) => {
    const sum = det.querySelector("summary");
    if (!sum) return;
    const orig = sum.textContent;
    det.addEventListener("toggle", () => {
      sum.textContent = det.open ? "Close −" : orig;
      if (window.ScrollTrigger) setTimeout(() => window.ScrollTrigger.refresh(), 80);
    });
  });
})();
