/* ==========================================================================
   Kimsang Silalahi — Applied AI Engineer (Awwwards Full-Motion Engine)
   Lenis Smooth Scroll + GSAP ScrollTrigger + 60fps Multi-Mode Telemetry Canvas
   ========================================================================== */

(function () {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const inIframe = window.parent && window.parent !== window;

  // 1. Fast Telemetry Preloader (Skipped immediately when dormant inside Triad iframe!)
  const preloader = document.getElementById("preloader");
  const preFill = document.getElementById("pre-fill");
  const prePct = document.getElementById("pre-pct");
  let pct = 0;

  function finishBoot() {
    if (preloader) preloader.classList.add("is-done");
    if (!inIframe) runHeroEntrance();
  }

  if (prefersReduced || !preloader || inIframe) {
    if (preloader) preloader.classList.add("is-done");
    if (!inIframe) runHeroEntrance();
  } else {
    const iv = setInterval(() => {
      pct = Math.min(100, pct + 25);
      if (preFill) preFill.style.width = pct + "%";
      if (prePct) prePct.textContent = String(pct).padStart(3, "0") + "%";
      if (pct >= 100) {
        clearInterval(iv);
        setTimeout(finishBoot, 120);
      }
    }, 85);
  }

  // 2. Lenis Smooth Scroll (Desktop fine pointer only; dormant when hidden inside iframe!)
  const isCoarse = window.matchMedia("(pointer: coarse)").matches;
  let worldPaused = inIframe;
  let triadMotionOn = !prefersReduced;
  let lenis = null;

  // Standalone & Cross-Origin OOPIF Embed Bridge (unified circular cursor + instant click SFX + Escape return!)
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
      @media (pointer: coarse) { .triad-oopif-cursor { display: none !important; } header, .site-nav { backdrop-filter: none !important; -webkit-backdrop-filter: none !important; } }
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
    } else {
      function raf(t) {
        if (!worldPaused) lenis.raf(t);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);
    }
  }

  // 3. Hero Split-Line Masked Entrance + Triad Portal Sync + History-Safe Anchor Scroll
  function runHeroEntrance() {
    if (typeof window.gsap === "undefined" || prefersReduced) return;
    const gsap = window.gsap;
    gsap.killTweensOf([".hero .line", "[data-hero-fade]"]);
    gsap.fromTo(
      ".hero .line",
      { yPercent: 112 },
      { yPercent: 0, duration: 1.1, stagger: 0.08, ease: "power4.out" }
    );
    gsap.fromTo(
      "[data-hero-fade]",
      { opacity: 0, y: 18 },
      { opacity: 1, y: 0, duration: 0.88, stagger: 0.06, delay: 0.14, ease: "power3.out" }
    );
  }

  const resumeCallbacks = [];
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

  // Re-trigger crisp entrance, pause/resume background CPU & cross-portfolio jumps via Triad Portal!
  window.addEventListener("message", (ev) => {
    if (!ev.data || typeof ev.data !== "object") return;
    if (ev.data.type === "TRIAD_WORLD_PAUSE") {
      setWorldPaused(true);
    } else if (ev.data.type === "TRIAD_WORLD_ENTER") {
      if (typeof ev.data.motionEnabled === "boolean") triadMotionOn = ev.data.motionEnabled;
      if (preloader) preloader.classList.add("is-done");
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

  // Top/Rail Scroll-Progress + Swiss Rail Active Section Spy + "/" Live Command Filter!
  const scrollProg = document.getElementById("scroll-progress");
  const railLinks = document.querySelectorAll(".rail-link[data-spy]");
  const spySections = Array.from(railLinks).map((a) => document.getElementById(a.getAttribute("data-spy"))).filter(Boolean);

  window.addEventListener("scroll", () => {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const pct = Math.min(100, (window.scrollY / max) * 100).toFixed(2) + "%";
    if (scrollProg) {
      if (window.innerWidth > 1080) {
        scrollProg.style.height = pct;
        scrollProg.style.width = "2px";
      } else {
        scrollProg.style.width = pct;
        scrollProg.style.height = "2px";
      }
    }
    if (spySections.length) {
      let activeId = spySections[0].id;
      const yMark = window.scrollY + window.innerHeight * 0.28;
      for (let i = 0; i < spySections.length; i++) {
        if (spySections[i].offsetTop <= yMark) activeId = spySections[i].id;
      }
      railLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("data-spy") === activeId));
    }
  }, { passive: true });

  const railSearch = document.getElementById("rail-search");
  const railMatchCount = document.getElementById("rail-match-count");
  if (railSearch) {
    window.addEventListener("keydown", (e) => {
      if (e.key === "/" && document.activeElement !== railSearch && !/INPUT|TEXTAREA/.test((document.activeElement && document.activeElement.tagName) || "")) {
        e.preventDefault();
        railSearch.focus();
      }
    });
    railSearch.addEventListener("input", () => {
      const q = railSearch.value.trim().toLowerCase();
      let shown = 0;
      document.querySelectorAll(".proj-item").forEach((item) => {
        const match = !q || item.textContent.toLowerCase().includes(q);
        if (q && match) item.classList.remove("is-extra-hidden");
        item.hidden = !match;
        if (match) shown++;
      });
      if (railMatchCount) railMatchCount.textContent = String(shown);
      if (q) {
        const sysEl = document.getElementById("systems");
        if (sysEl && sysEl.getBoundingClientRect().top > window.innerHeight * 0.75) {
          if (lenis) lenis.scrollTo(sysEl, { offset: -24 });
          else sysEl.scrollIntoView({ behavior: "smooth" });
        }
      }
    });
  }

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

  // Manual Theme Override + ScrollTrigger Automatic Chapter Theme Shift
  const root = document.documentElement;
  const themeBtn = document.getElementById("theme-toggle");
  let manualLock = false;

  function setTheme(t) {
    root.setAttribute("data-theme", t);
    if (themeBtn) themeBtn.textContent = t === "dark" ? "Light" : "Dark";
  }

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      manualLock = true;
      setTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark");
    });
  }

  if (typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined") {
    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;

    document.querySelectorAll("[data-bg]").forEach((sec) => {
      ScrollTrigger.create({
        trigger: sec,
        start: "top 52%",
        end: "bottom 52%",
        onToggle: (self) => {
          if (self.isActive && !manualLock) {
            setTheme(sec.getAttribute("data-bg") || "dark");
          }
        }
      });
    });

    // Scroll-scrubbed word-by-word illumination on Thesis
    const words = gsap.utils.toArray(".thesis-word");
    if (words.length) {
      ScrollTrigger.create({
        trigger: "#thesis",
        start: "top 75%",
        end: "bottom 55%",
        scrub: true,
        onUpdate: (self) => {
          const litCount = Math.floor(self.progress * (words.length + 2));
          words.forEach((w, idx) => w.classList.toggle("lit", idx <= litCount));
        }
      });
    }

    // Animated Counters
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
          const obj = { val: 0 };
          gsap.to(obj, {
            val: target,
            duration: 1.4,
            ease: "power3.out",
            onUpdate: () => {
              el.textContent = prefix + obj.val.toFixed(decimals) + suffix;
            }
          });
        }
      });
    });
  }

  // 4. Velocity-Reactive Infinite Ticker (Zero forced layout reflows inside rAF!)
  const tickerTrack = document.getElementById("ticker-track");
  if (tickerTrack && !prefersReduced) {
    let x = 0;
    let baseSpeed = 0.65;
    let tickerActive = false;
    let cachedHalf = tickerTrack.scrollWidth / 2;
    window.addEventListener("resize", () => {
      cachedHalf = tickerTrack.scrollWidth / 2;
    }, { passive: true });
    function stepTicker() {
      if (worldPaused) {
        tickerActive = false;
        return;
      }
      if (triadMotionOn) {
        if (!cachedHalf) cachedHalf = tickerTrack.scrollWidth / 2;
        const extra = lenis ? Math.min(3.5, Math.abs(lenis.velocity || 0) * 0.04) : 0;
        x -= baseSpeed + extra;
        if (cachedHalf > 0 && Math.abs(x) >= cachedHalf) x = 0;
        tickerTrack.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`;
      }
      requestAnimationFrame(stepTicker);
    }
    function startTicker() {
      cachedHalf = tickerTrack.scrollWidth / 2;
      if (!tickerActive && !worldPaused) {
        tickerActive = true;
        requestAnimationFrame(stepTicker);
      }
    }
    resumeCallbacks.push(startTicker);
    startTicker();
  }

  // 5. Custom Precision Cursor (Standalone only) + Magnetic Buttons + Floating Hover Preview
  const dot = document.getElementById("cursor-dot");
  const ring = document.getElementById("cursor-ring");
  const preview = document.getElementById("hover-preview");
  const previewImg = document.getElementById("hover-preview-img");
  const previewCap = document.getElementById("hover-preview-cap");

  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    window.addEventListener("mousemove", (e) => {
      const tx = e.clientX;
      const ty = e.clientY;
      if (!inIframe && dot) {
        dot.style.left = tx + "px";
        dot.style.top = ty + "px";
      }
      if (preview) {
        const px = Math.min(window.innerWidth - 330, tx + 26);
        const py = Math.max(80, Math.min(window.innerHeight - 210, ty - 90));
        preview.style.left = px + "px";
        preview.style.top = py + "px";
      }
    }, { passive: true });

    if (!inIframe && dot && ring) {
      let rx = -100, ry = -100, tx = -100, ty = -100;
      window.addEventListener("mousemove", (e) => { tx = e.clientX; ty = e.clientY; }, { passive: true });
      function loopRing() {
        rx += (tx - rx) * 0.18;
        ry += (ty - ry) * 0.18;
        ring.style.left = rx + "px";
        ring.style.top = ry + "px";
        requestAnimationFrame(loopRing);
      }
      requestAnimationFrame(loopRing);

      document.querySelectorAll("a, button").forEach((el) => {
        el.addEventListener("mouseenter", () => ring.classList.add("is-hover"));
        el.addEventListener("mouseleave", () => ring.classList.remove("is-hover"));
      });
    }
  }

  // Magnetic pull on [data-magnetic]
  document.querySelectorAll("[data-magnetic]").forEach((btn) => {
    btn.addEventListener("mousemove", (e) => {
      const r = btn.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) * 0.22;
      const dy = (e.clientY - (r.top + r.height / 2)) * 0.22;
      btn.style.transform = `translate(${dx}px, ${dy}px)`;
    });
    btn.addEventListener("mouseleave", () => {
      btn.style.transform = "translate(0, 0)";
    });
  });

  // 6. Project Archive: Hover Preview + Click Accordion + Category Filter
  const projItems = document.querySelectorAll(".proj-item");
  projItems.forEach((item) => {
    const trig = item.querySelector(".proj-trigger");
    const shot = item.getAttribute("data-shot");
    const cap = item.getAttribute("data-cap");

    if (trig) {
      trig.addEventListener("mouseenter", () => {
        if (preview && previewImg && shot && !item.classList.contains("is-open")) {
          previewImg.src = shot;
          if (previewCap) previewCap.textContent = cap || "";
          preview.classList.add("is-active");
        }
      });
      trig.addEventListener("mouseleave", () => {
        if (preview) preview.classList.remove("is-active");
      });
      trig.addEventListener("click", () => {
        const open = item.classList.toggle("is-open");
        trig.setAttribute("aria-expanded", open ? "true" : "false");
        const pill = trig.querySelector(".proj-detail-pill");
        if (pill) pill.textContent = open ? "Close −" : "Detail +";
        if (open && preview) preview.classList.remove("is-active");
        if (window.ScrollTrigger) setTimeout(() => window.ScrollTrigger.refresh(), 120);
      });
    }
  });

  let allSystemsExpanded = false;
  const moreSystemsBtn = document.getElementById("toggle-more-systems");
  if (moreSystemsBtn) {
    moreSystemsBtn.addEventListener("click", () => {
      allSystemsExpanded = !allSystemsExpanded;
      moreSystemsBtn.setAttribute("aria-expanded", allSystemsExpanded ? "true" : "false");
      const firstSpan = moreSystemsBtn.querySelector("span");
      if (firstSpan) {
        firstSpan.textContent = allSystemsExpanded
          ? "− SHOW TOP 06 FLAGSHIP SYSTEMS ONLY"
          : "+ VIEW ALL 12 SYSTEMS (06 MORE ARCHIVED)";
      }
      projItems.forEach((item) => {
        if (item.getAttribute("data-extra") === "1") {
          item.classList.toggle("is-extra-hidden", !allSystemsExpanded);
        }
      });
      if (window.ScrollTrigger) setTimeout(() => window.ScrollTrigger.refresh(), 100);
    });
  }

  document.querySelectorAll(".filter-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      const g = tab.getAttribute("data-filter");
      document.querySelectorAll(".filter-tab").forEach((b) => b.classList.remove("active"));
      tab.classList.add("active");
      projItems.forEach((item) => {
        const ig = item.getAttribute("data-group");
        if (g !== "all") {
          item.classList.remove("is-extra-hidden");
        } else if (!allSystemsExpanded && item.getAttribute("data-extra") === "1") {
          item.classList.add("is-extra-hidden");
        }
        item.hidden = !(g === "all" || ig === g);
      });
      if (moreSystemsBtn) moreSystemsBtn.parentElement.hidden = g !== "all";
      if (window.ScrollTrigger) window.ScrollTrigger.refresh();
    });
  });

  const dossierToggleBtn = document.getElementById("toggle-dossier-vault");
  const dossierVault = document.getElementById("dossier-vault");
  const dossierBtnLabel = document.getElementById("dossier-btn-label");
  if (dossierToggleBtn && dossierVault) {
    dossierToggleBtn.addEventListener("click", () => {
      const collapsed = dossierVault.classList.toggle("is-collapsed");
      const isOpen = !collapsed;
      dossierToggleBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
      if (dossierBtnLabel) {
        dossierBtnLabel.textContent = isOpen
          ? "− Close Full Dossier"
          : "+ Open Full Dossier (9 Roles · 18 Certs · 70+ Skills)";
      }
      if (window.ScrollTrigger) setTimeout(() => window.ScrollTrigger.refresh(), 100);
    });
  }

  // Copy CLI commands
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const cmd = btn.getAttribute("data-copy") || "";
      const prev = btn.textContent;
      navigator.clipboard.writeText(cmd).then(() => {
        btn.textContent = "COPIED ✓";
        setTimeout(() => (btn.textContent = prev), 1400);
      });
    });
  });

  // Interactive 4-Tab Engineering Dossier Switcher
  document.querySelectorAll("[data-dossier-tab]").forEach((tab) => {
    tab.addEventListener("click", () => {
      const key = tab.getAttribute("data-dossier-tab");
      document.querySelectorAll("[data-dossier-tab]").forEach((b) => b.classList.toggle("active", b === tab));
      document.querySelectorAll("[data-dossier-pane]").forEach((p) => {
        p.classList.toggle("is-active", p.getAttribute("data-dossier-pane") === key);
      });
      if (window.ScrollTrigger) setTimeout(() => window.ScrollTrigger.refresh(), 80);
    });
  });

  // Live Medan UTC+7 Clock
  const clockEl = document.getElementById("medan-clock");
  if (clockEl) {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Jakarta",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false
    });
    const tickClock = () => (clockEl.textContent = fmt.format(new Date()) + " WIB");
    tickClock();
    setInterval(tickClock, 1000);
  }

  // 7. CLEAR & SOFT INTERACTIVE SYSTEM WALKTHROUGH CANVAS (3 Easy-to-Understand Modes)
  const canvas = document.getElementById("telemetry-canvas");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    let mode = "firewall";
    let w = 600, h = 320, dpr = Math.min(window.innerWidth < 768 ? 1.5 : 1.75, window.devicePixelRatio || 1);
    let t = 0;
    let blockedCount = 104;
    let modeReveal = 1;

    const hudMetric1 = document.getElementById("hud-m1");
    const hudMetric2 = document.getElementById("hud-m2");
    const hudState = document.getElementById("hud-state");
    const simGuide = document.getElementById("sim-guide");

    const MODE_COPY = {
      firewall: {
        guide: '<strong>agentwall:</strong> Blocks <code class="num">.env</code> leaks &amp; masks API keys in <strong>0.06 ms</strong>.',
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
      dpr = Math.min(window.innerWidth < 768 ? 1.5 : 1.75, window.devicePixelRatio || 1);
      w = Math.max(260, r.width);
      h = Math.max(230, r.height);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize);

    function roundRectPath(x, y, rw, rh, rad) {
      const r = Math.min(rad, rw * 0.5, rh * 0.5);
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + rw, y, x + rw, y + rh, r);
      ctx.arcTo(x + rw, y + rh, x, y + rh, r);
      ctx.arcTo(x, y + rh, x, y, r);
      ctx.arcTo(x, y, x + rw, y, r);
      ctx.closePath();
    }

    // 3 clear, calm horizontal lanes for Agent Firewall:
    //   lane 0 (top)    : Safe tool request -> Allowed
    //   lane 1 (middle) : API key in output -> Key Masked
    //   lane 2 (bottom) : .env secret leak  -> Blocked at agentwall gate
    const orbs = [
      { lane: 0, prog: 0.08, speed: 0.0026 },
      { lane: 0, prog: 0.56, speed: 0.0026 },
      { lane: 1, prog: 0.28, speed: 0.0023 },
      { lane: 1, prog: 0.78, speed: 0.0023 },
      { lane: 2, prog: 0.16, speed: 0.0024 },
      { lane: 2, prog: 0.66, speed: 0.0024 }
    ];
    const softRipples = [];

    function applyModeUI(nextMode) {
      mode = nextMode;
      modeReveal = 0.08;
      const meta = MODE_COPY[mode] || MODE_COPY.firewall;
      if (simGuide) simGuide.innerHTML = meta.guide;
      if (hudMetric1) hudMetric1.textContent = meta.m1;
      if (hudMetric2) hudMetric2.textContent = meta.m2();
      if (hudState) hudState.textContent = meta.state;
    }

    document.querySelectorAll(".mode-btn:not(.mode-btn--attack)").forEach((b) => {
      b.addEventListener("click", () => {
        const nextMode = b.getAttribute("data-mode") || "firewall";
        document.querySelectorAll(".mode-btn:not(.mode-btn--attack)").forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        applyModeUI(nextMode);
      });
    });

    const attackBtn = document.getElementById("inject-attack-btn");
    if (attackBtn) {
      attackBtn.addEventListener("click", () => {
        document.querySelectorAll(".mode-btn:not(.mode-btn--attack)").forEach((x) => {
          x.classList.toggle("active", x.getAttribute("data-mode") === "firewall");
        });
        if (mode !== "firewall") applyModeUI("firewall");
        // Gently launch 2 calm test leak orbs along Lane 3 (no harsh flash!)
        orbs.push({ lane: 2, prog: 0.02, speed: 0.0034, temp: true });
        orbs.push({ lane: 2, prog: -0.1, speed: 0.0034, temp: true });
        if (hudState) {
          hudState.textContent = "● Blocking test .env leak...";
          setTimeout(() => {
            if (mode === "firewall" && hudState) hudState.textContent = "● Active protection";
          }, 1800);
        }
      });
    }

    function clearSoftStage() {
      ctx.clearRect(0, 0, w, h);
    }

    function drawFirewall() {
      const compact = w < 480;
      const padX = compact ? 14 : 26;
      const startX = padX + (compact ? 64 : 92);
      const endX = w - padX - (compact ? 68 : 98);
      const gateX = (startX + endX) * 0.5;
      const spanX = Math.max(80, endX - startX);

      // Top 3 Stage Headers (Left -> Center Shield -> Right) so the flow is instantly obvious!
      ctx.font = compact ? "600 10px 'Space Grotesk', sans-serif" : "600 11.5px 'Space Grotesk', sans-serif";
      ctx.fillStyle = "rgba(245, 245, 247, 0.55)";
      ctx.textAlign = "left";
      ctx.fillText("1. AI Agent Call", padX, 24);

      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(245, 245, 247, 0.92)";
      ctx.fillText(compact ? "2. agentwall (0.06ms)" : "2. agentwall Filter (0.06 ms)", gateX, 24);

      ctx.textAlign = "right";
      ctx.fillStyle = "rgba(245, 245, 247, 0.55)";
      ctx.fillText("3. Safe Result", w - padX, 24);

      const laneY = [h * 0.33, h * 0.56, h * 0.79];
      const lanes = [
        {
          inLabel: compact ? "Read / Test" : "Safe tool call",
          outLabel: compact ? "✓ Allowed" : "✓ Allowed safely",
          inColor: "#E4E4E7",
          outColor: "#6EE7B7"
        },
        {
          inLabel: compact ? "API key sk-*" : "Contains API key",
          outLabel: compact ? "✓ Masked" : "✓ Key masked",
          inColor: "#FDE68A",
          outColor: "#6EE7B7"
        },
        {
          inLabel: compact ? "Leak .env" : "Reads .env secret",
          outLabel: compact ? "✕ Blocked" : "✕ Blocked at gate",
          inColor: "#FCA5A5",
          outColor: "rgba(252, 165, 165, 0.75)"
        }
      ];

      // Center soft rounded agentwall shield pillar
      const shieldW = compact ? 24 : 30;
      const shieldTop = laneY[0] - 24;
      const shieldH = laneY[2] - laneY[0] + 48;
      roundRectPath(gateX - shieldW * 0.5, shieldTop, shieldW, shieldH, 14);
      ctx.fillStyle = "rgba(245, 245, 247, 0.055)";
      ctx.fill();
      ctx.strokeStyle = "rgba(245, 245, 247, 0.22)";
      ctx.lineWidth = 1;
      ctx.stroke();

      // Draw each calm horizontal lane + clear left/right labels
      lanes.forEach((L, idx) => {
        const y = laneY[idx];
        ctx.font = compact ? "500 9.5px 'Space Grotesk', sans-serif" : "500 11px 'Space Grotesk', sans-serif";

        ctx.textAlign = "left";
        ctx.fillStyle = "rgba(245, 245, 247, 0.74)";
        ctx.fillText(L.inLabel, padX, y + 4);

        ctx.textAlign = "right";
        ctx.fillStyle = L.outColor;
        ctx.fillText(L.outLabel, w - padX, y + 4);

        // Left track (Agent -> Shield)
        ctx.strokeStyle = "rgba(245, 245, 247, 0.10)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(startX, y);
        ctx.lineTo(gateX - shieldW * 0.5, y);
        ctx.stroke();

        // Right track (Shield -> Output; dashed & faint on blocked lane 2)
        ctx.strokeStyle = idx === 2 ? "rgba(252, 165, 165, 0.08)" : "rgba(110, 231, 183, 0.16)";
        if (idx === 2) ctx.setLineDash([3, 4]);
        ctx.beginPath();
        ctx.moveTo(gateX + shieldW * 0.5, y);
        ctx.lineTo(endX, y);
        ctx.stroke();
        ctx.setLineDash([]);
      });

      // Gentle flowing orbs along the 3 lanes
      for (let i = orbs.length - 1; i >= 0; i--) {
        const ob = orbs[i];
        if (triadMotionOn) ob.prog += ob.speed;

        const y = laneY[ob.lane];

        // Blocked lane stops softly right at the center shield (prog === 0.5)
        if (ob.lane === 2 && ob.prog >= 0.48) {
          softRipples.push({ x: gateX - shieldW * 0.35, y, r: 4, alpha: 0.55, color: "252, 165, 165" });
          blockedCount++;
          if (hudMetric2 && mode === "firewall") hudMetric2.textContent = blockedCount + " leaks blocked";
          if (ob.temp) {
            orbs.splice(i, 1);
            continue;
          }
          ob.prog = -0.05;
        } else if (ob.prog > 1.04) {
          if (ob.temp) {
            orbs.splice(i, 1);
            continue;
          }
          ob.prog = -0.04;
        }

        if (ob.prog < 0) continue;

        const x = startX + ob.prog * spanX;
        const edgeFade = Math.min(1, ob.prog * 6, (1.04 - ob.prog) * 6);
        const passedGate = ob.prog >= 0.5;
        const color =
          ob.lane === 2
            ? "#FCA5A5"
            : ob.lane === 1
            ? (passedGate ? "#6EE7B7" : "#FDE68A")
            : (passedGate ? "#6EE7B7" : "#F5F5F7");

        // Soft tail
        ctx.globalAlpha = Math.max(0, edgeFade * 0.28);
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(Math.max(startX, x - 20), y);
        ctx.lineTo(x, y);
        ctx.stroke();

        // Soft orb core
        ctx.globalAlpha = Math.max(0, edgeFade * 0.92);
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x, y, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      // Soft dissolve ripples at shield gate
      for (let r = softRipples.length - 1; r >= 0; r--) {
        const rp = softRipples[r];
        rp.r += 0.45;
        rp.alpha *= 0.93;
        if (rp.alpha < 0.02) {
          softRipples.splice(r, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(${rp.color}, ${rp.alpha.toFixed(3)})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.textAlign = "left";
    }

    function drawWorktree() {
      const compact = w < 480;
      const padX = compact ? 18 : 34;
      const barW = Math.max(120, w - padX * 2);
      const y1 = h * 0.30;
      const y2 = h * 0.64;

      ctx.textAlign = "left";
      ctx.font = compact ? "500 10.5px 'Space Grotesk', sans-serif" : "500 12px 'Space Grotesk', sans-serif";
      ctx.fillStyle = "rgba(245, 245, 247, 0.65)";
      ctx.fillText("Without Skill (Standard AI Agent)", padX, y1 - 12);

      ctx.textAlign = "right";
      ctx.font = compact ? "600 11px 'IBM Plex Mono', monospace" : "600 12.5px 'IBM Plex Mono', monospace";
      ctx.fillStyle = "rgba(245, 245, 247, 0.72)";
      ctx.fillText("44% pass", padX + barW, y1 - 12);

      // Track 1
      roundRectPath(padX, y1, barW, 20, 10);
      ctx.fillStyle = "rgba(245, 245, 247, 0.06)";
      ctx.fill();

      roundRectPath(padX, y1, Math.max(16, barW * 0.44 * modeReveal), 20, 10);
      ctx.fillStyle = "rgba(161, 161, 170, 0.48)";
      ctx.fill();

      // Row 2: With Verified Skill
      ctx.textAlign = "left";
      ctx.font = compact ? "600 10.5px 'Space Grotesk', sans-serif" : "600 12px 'Space Grotesk', sans-serif";
      ctx.fillStyle = "#F5F5F7";
      ctx.fillText(compact ? "With prove-it Verified Skill" : "With prove-it Verified Skill (Clean Git Worktree)", padX, y2 - 12);

      ctx.textAlign = "right";
      ctx.font = compact ? "600 11px 'IBM Plex Mono', monospace" : "600 12.5px 'IBM Plex Mono', monospace";
      ctx.fillStyle = "#6EE7B7";
      ctx.fillText("82% pass (+38%)", padX + barW, y2 - 12);

      // Track 2
      roundRectPath(padX, y2, barW, 22, 11);
      ctx.fillStyle = "rgba(245, 245, 247, 0.06)";
      ctx.fill();

      roundRectPath(padX, y2, Math.max(18, barW * 0.82 * modeReveal), 22, 11);
      ctx.fillStyle = "rgba(110, 231, 183, 0.78)";
      ctx.fill();

      // Bottom plain-language takeaway
      ctx.textAlign = "left";
      ctx.font = compact ? "500 10px 'Space Grotesk', sans-serif" : "500 11px 'Space Grotesk', sans-serif";
      ctx.fillStyle = "rgba(245, 245, 247, 0.52)";
      ctx.fillText("Tested on held-out Git bugfix commits · 95% confidence · 50% fewer tokens", padX, h - 18);
    }

    function drawRanker() {
      const compact = w < 480;
      const padL = compact ? 22 : 36, padR = compact ? 22 : 36, padT = 34, padB = 36;
      const cw = Math.max(100, w - padL - padR);
      const ch = Math.max(90, h - padT - padB);

      // Soft horizontal reference lines (25%, 50%, 75%)
      ctx.strokeStyle = "rgba(245, 245, 247, 0.06)";
      ctx.lineWidth = 1;
      [0.25, 0.5, 0.75].forEach((lv) => {
        const gy = padT + ch - lv * ch;
        ctx.beginPath();
        ctx.moveTo(padL, gy);
        ctx.lineTo(padL + cw, gy);
        ctx.stroke();
      });

      // Soft area fill under the Learned Model curve
      ctx.beginPath();
      for (let i = 0; i <= 40; i++) {
        const px = padL + (i / 40) * cw;
        const val = (0.82 - (i / 40) * 0.10 + Math.sin(i * 0.2 + t * 0.02) * 0.006) * modeReveal;
        const py = padT + ch - val * ch;
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.lineTo(padL + cw, padT + ch);
      ctx.lineTo(padL, padT + ch);
      ctx.closePath();
      ctx.fillStyle = "rgba(110, 231, 183, 0.09)";
      ctx.fill();

      // Learned DuckDB ML Curve (~74%)
      ctx.strokeStyle = "#6EE7B7";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let i = 0; i <= 40; i++) {
        const px = padL + (i / 40) * cw;
        const val = (0.82 - (i / 40) * 0.10 + Math.sin(i * 0.2 + t * 0.02) * 0.006) * modeReveal;
        const py = padT + ch - val * ch;
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Manual Heuristic Baseline Curve (~24%)
      ctx.strokeStyle = "rgba(161, 161, 170, 0.55)";
      ctx.lineWidth = 1.8;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      for (let i = 0; i <= 40; i++) {
        const px = padL + (i / 40) * cw;
        const val = (0.27 - (i / 40) * 0.05 + Math.sin(i * 0.24 + t * 0.015) * 0.004) * modeReveal;
        const py = padT + ch - val * ch;
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Clear plain-English curve labels
      ctx.textAlign = "left";
      ctx.font = compact ? "600 10px 'Space Grotesk', sans-serif" : "600 11.5px 'Space Grotesk', sans-serif";
      ctx.fillStyle = "#6EE7B7";
      ctx.fillText(
        compact ? "Learned ML Model (~79M Rows) — 74% Accuracy" : "Learned DuckDB ML Model (~79M Rows) — 74% Top-50 Accuracy (3×)",
        padL + 4,
        padT + 14
      );

      ctx.font = compact ? "500 10px 'Space Grotesk', sans-serif" : "500 11px 'Space Grotesk', sans-serif";
      ctx.fillStyle = "rgba(245, 245, 247, 0.56)";
      ctx.fillText(
        compact ? "Manual Rules Baseline — 24% Accuracy" : "Manual Heuristic Rules Baseline — 24% Top-50 Accuracy",
        padL + 4,
        padT + ch - 28
      );

      ctx.font = "500 9.5px 'IBM Plex Mono', monospace";
      ctx.fillStyle = "rgba(245, 245, 247, 0.38)";
      ctx.fillText("Top-10 Results", padL, h - 12);
      ctx.textAlign = "right";
      ctx.fillText("Top-50 Results", padL + cw, h - 12);
      ctx.textAlign = "left";
    }

    let canvasRunning = false;
    let simInView = true;
    if (typeof window.IntersectionObserver === "function") {
      new IntersectionObserver((entries) => {
        simInView = Boolean(entries[0] && entries[0].isIntersecting);
        if (simInView && !canvasRunning && !worldPaused) {
          canvasRunning = true;
          requestAnimationFrame(animate);
        }
      }, { threshold: 0.02 }).observe(canvas);
    }
    function animate() {
      if (worldPaused || !simInView) {
        canvasRunning = false;
        return;
      }
      t++;
      modeReveal += (1 - modeReveal) * 0.08;
      clearSoftStage();
      if (mode === "firewall") drawFirewall();
      else if (mode === "worktree") drawWorktree();
      else drawRanker();
      if (!prefersReduced) requestAnimationFrame(animate);
      else canvasRunning = false;
    }
    function startCanvas() {
      resize();
      if (!canvasRunning && !worldPaused && simInView) {
        canvasRunning = true;
        animate();
      }
    }
    resumeCallbacks.push(startCanvas);
    startCanvas();
  }

  document.querySelectorAll("details.mini-fold, details.swiss-fold").forEach((det) => {
    const sum = det.querySelector("summary");
    if (!sum) return;
    const pill = sum.querySelector(".fold-pill");
    const orig = pill ? pill.textContent : sum.textContent;
    det.addEventListener("toggle", () => {
      if (pill) pill.textContent = det.open ? "CLOSE −" : orig;
      else sum.textContent = det.open ? "Close −" : orig;
      if (window.ScrollTrigger) setTimeout(() => window.ScrollTrigger.refresh(), 80);
    });
  });
})();
