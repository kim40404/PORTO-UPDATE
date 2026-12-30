/* ==========================================================================
   Kimsang Silalahi — AI Creative Technologies (Cinema Exhibition Engine v21)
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
      const next = root.getAttribute("data-theme") === "cinema" ? "paper" : "cinema";
      root.setAttribute("data-theme", next);
      themeBtn.textContent = next === "cinema" ? "Paper" : "Cinema";
    });
  }

  // Stuck-Free Single Circular Cursor + Parent Handoff
  if (inIframe) {
    const st = document.createElement("style");
    st.textContent = `
      @media (min-width: 901px) {
        .ct-header, .ct-hero, .ct-section, .ct-footer { padding-left: 104px !important; }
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
        .triad-oopif-cursor.is-hover { width: 42px; height: 42px; margin-left: -21px; margin-top: -21px; background: rgba(240,90,26,0.16); border-color: #F05A1A; }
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
        const hit = lastTarget && lastTarget.closest && lastTarget.closest("a, button, [role='button'], [role='slider'], video");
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
        const hit = e.target && e.target.closest && e.target.closest("a, button, [role='button'], [role='slider'], video");
        ring.classList.toggle("is-hover", Boolean(hit));
      }, { passive: true });
      document.addEventListener("mouseleave", () => ring.classList.remove("is-vis"), { passive: true });
      window.addEventListener("blur", () => ring.classList.remove("is-vis"), { passive: true });
    }
  }

  function runWorldChoreo() {
    if (typeof window.gsap === "undefined" || prefersReduced || !triadMotionOn) return;
    const gsap = window.gsap;
    gsap.killTweensOf("[data-choreo], .ex-card");
    gsap.fromTo(
      "[data-choreo]",
      { opacity: 0, y: 24, scale: 0.985 },
      { opacity: 1, y: 0, scale: 1, duration: 0.82, stagger: 0.08, ease: "power3.out", clearProps: "transform" }
    );
    gsap.fromTo(
      ".ex-card",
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

  // Widescreen 1080p Showreel Theater + Live Timecode
  const REELS = [
    { src: "assets/Kimsang_Silalahi_Showreel_2026.mp4", poster: "assets/frame_75_a.jpg", label: "01 · 75s Studio Master — Voiceover, BGM & SFX (1080p 60fps · −14 LUFS)" },
    { src: "assets/kimsang-60-bgm.mp4", poster: "assets/frame_60_bgm.jpg", label: "02 · 60s Kinetic Portfolio Showreel — Electronic BGM & Beat SFX (1080p 60fps)" },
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
    tab.addEventListener("click", () => selectReel(Number(tab.getAttribute("data-idx") || 0), false));
  });

  document.querySelectorAll("[data-play-reel]").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectReel(Number(btn.getAttribute("data-play-reel") || 0), true);
      window.scrollTo({ top: 0, behavior: "smooth" });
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
    }, 60);
  }

  // Darkroom Code <-> Frame Split Slider
  const SHOTS = [
    {
      img: "assets/frame_75_a.jpg",
      code: `// Shot 01 · Word-Synced Editorial Typography (60.0 fps)\nexport const EditorialShot = ({ frame }) => {\n  const y = (1 - spring({ frame, fps: 60, stiffness: 140 })) * 42;\n  const word = alignElevenLabsTimestamp(frame, timings);\n\n  return (\n    <Stage paper="#F4F0E8" ink="#11100E" accent="#F05A1A">\n      <Headline y={y} active={word}>EVERY FRAME IS CODE.</Headline>\n      <BeatFoley atFrame={18} wav="shutter_48khz.wav" />\n    </Stage>\n  );\n};`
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
  let sliderTouched = false;

  function setSplit(pct) {
    currentSplit = Math.max(10, Math.min(90, pct));
    if (leftCode) leftCode.style.clipPath = `inset(0 ${100 - currentSplit}% 0 0)`;
    if (divider) divider.style.left = currentSplit + "%";
    if (stage) stage.setAttribute("aria-valuenow", String(Math.round(currentSplit)));
  }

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
      if (e.key === "ArrowLeft") { e.preventDefault(); sliderTouched = true; setSplit(currentSplit - 5); }
      else if (e.key === "ArrowRight") { e.preventDefault(); sliderTouched = true; setSplit(currentSplit + 5); }
    });

    if (!prefersReduced) {
      let phase = 0, running = false, inView = true;
      if (typeof window.IntersectionObserver === "function") {
        new IntersectionObserver((entries) => {
          inView = Boolean(entries[0] && entries[0].isIntersecting);
          if (inView && !running && !worldPaused && !sliderTouched) {
            running = true;
            requestAnimationFrame(breathe);
          }
        }, { threshold: 0.05 }).observe(stage);
      }
      function breathe() {
        if (worldPaused || sliderTouched || !inView) { running = false; return; }
        if (triadMotionOn) { phase += 0.02; setSplit(52 + Math.sin(phase) * 13); }
        requestAnimationFrame(breathe);
      }
      function startBreathe() {
        if (!running && !worldPaused && !sliderTouched && inView) {
          running = true;
          requestAnimationFrame(breathe);
        }
      }
      resumeCallbacks.push(startBreathe);
      startBreathe();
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

  // Slide-Over Exhibition & Studio Dossier Sheet
  const WORKS = {
    "content-os": {
      kicker: "SELF-BUILT AI MEDIA ENGINE & STUDIO FILMS",
      title: "Content OS (10 Platforms) & BangunWeb Film",
      shot: "assets/frame_75_b.jpg",
      desc: "End-to-end creative pipeline turning 1 markdown brief into bilingual EN/ID scripts (−80% drafting time), 60fps Remotion TSX masters (9:16, 4:5, 16:9), word-synced ElevenLabs voiceover, and 10-channel native publishing gated behind 1-tap Telegram human approval. Powers @fable6_ (~860K+ views, 459K top film) and BangunWeb's 23.8K+ commercial launch film.",
      links: [
        ["Watch @fable6_ Studio ↗", "https://www.tiktok.com/@fable6_", true],
        ["HiJob 100% Creative Profile ↗", "https://hijob.work/en/cv/kimsang-silalahi-NDg5ODctYmIzNGNiYzc", false]
      ]
    },
    "remake": {
      kicker: "OPEN-SOURCE PERCEPTUAL VIDEO COMPILER",
      title: "remake-anything — Reference Video → Remotion TSX",
      shot: "assets/remake-anything-sol.jpg",
      desc: "Replaces blind multimodal video prompting with deterministic FFmpeg scene cut detection, k-means++ CIELAB L*a*b* color palette clustering, and 8kHz RMS audio beat extraction—emitting modular 60fps TypeScript compositions graded across 6 perceptual SSIM axes (91/100 convergence).",
      links: [
        ["6-Axis Visual Diff Demo ↗", "https://kimsang-agent-suite.vercel.app/demos/remake-score.html", true],
        ["GitHub Repository ↗", "https://github.com/kim40404/remake-anything", false]
      ]
    },
    "roblox-3d": {
      kicker: "3D SPATIAL DESIGN & GAMEPLAY · EXSTORE.ID",
      title: "BEST OUTFITS 3D Virtual Mall & Gunung Gila",
      shot: "assets/growmate-800.webp",
      desc: "Designed 3D retail store architecture, lighting atmospheres, and spatial player wayfinding for BEST OUTFITS alongside progressive Lua obstacle mechanics and reward loops for GUNUNG GILA on Roblox—serving 1,000+ daily active players.",
      links: [
        ["Play BEST OUTFITS 3D ↗", "https://www.roblox.com/games/84788261183961/BEST-OUTFITS", true],
        ["Play GUNUNG GILA ↗", "https://www.roblox.com/games/89937206445659/GUNUNG-GILA", false],
        ["GrowMate Social UI ↗", "https://growmate-app.vercel.app", false]
      ]
    },
    "interactive-ui": {
      kicker: "INTERACTIVE WEB DESIGN & DATA VISUALIZATION",
      title: "CiteReady UI, CareerVerse (−40% Load) & D3.js Viz",
      shot: "assets/citeready-live-800.webp",
      desc: "Production web interfaces engineered for visual clarity and speed: CiteReady (Next.js 15 + Framer Motion GEO dashboard), CareerVerse (−40% initial load time via React/TS code-splitting), EPL D3.js + Conditional GAN tactical pitch presented to football clubs, and BeeMy live IoT dashboard.",
      links: [
        ["Open CiteReady UI ↗", "https://cite-ready.vercel.app", true],
        ["EPL D3.js Tactical Pitch ↗", "https://siahaanplaymaker.streamlit.app/", false],
        ["BeeMy Live Dashboard ↗", "https://beemy-fe0b9.web.app/", false]
      ]
    }
  };

  const sheet = document.getElementById("detail-sheet");
  const backdrop = document.getElementById("sheet-backdrop");
  const sheetClose = document.getElementById("sheet-close");
  const sheetKicker = document.getElementById("sheet-kicker");
  const workBody = document.getElementById("sheet-work-body");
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

  function openWork(id) {
    const w = WORKS[id];
    if (!w || !workBody || !dossierBody) return;
    if (sheetKicker) sheetKicker.textContent = w.kicker;
    dossierBody.hidden = true;
    workBody.hidden = false;
    const linksHtml = (w.links || [])
      .map(([lbl, url, pri]) => `<a class="${pri ? "ct-btn-primary" : "ct-btn-secondary"}" href="${url}" target="_blank" rel="noopener">${lbl}</a>`)
      .join("");
    workBody.innerHTML = `
      <img class="sheet-shot" src="${w.shot}" alt="${w.title}" />
      <h3 class="sheet-title">${w.title}</h3>
      <p class="sheet-sub">${w.desc}</p>
      <div style="margin-top:22px;display:flex;gap:10px;flex-wrap:wrap;">${linksHtml}</div>
    `;
    workBody.scrollTop = 0;
    openSheet();
  }

  document.querySelectorAll("[data-work-id]").forEach((el) => {
    const id = el.getAttribute("data-work-id");
    el.addEventListener("click", () => openWork(id));
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openWork(id);
      }
    });
  });

  function openDossier(tabKey) {
    if (!workBody || !dossierBody) return;
    if (sheetKicker) sheetKicker.textContent = "STUDIO FABLE6 & CREATIVE DOSSIER";
    workBody.hidden = true;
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
})();
