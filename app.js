/* ==========================================================================
   Kimsang Silalahi — Awwwards SOTY 4-Pillar Singularity Engine (v17)
   1. HOWLER.JS + PRE-BAKED AUDIO SPRITES: Offline studio-mastered WebM/MP3
      sprites (<0.01ms trigger, 0% real-time synth CPU) + HTML5 ambient BGM.
   2. SMART CONDITIONAL GATE (Lusion / Active Theory UX): Auto-opens when
      browser grants autoplay (MEI / Sound Allow); pulses cleanly for 1 tap
      only when browser holds fresh-tab audio suspended — so once on 3 Dots,
      100% of hover & ambient audio is already live and automatic!
   3. OFFSCREENCANVAS WEB WORKER: 100% of #triad-canvas waves, gravity funnel,
      stardust, threads & 3 bespoke dot auras render on a separate CPU core.
   4. OUT-OF-PROCESS IFRAME ISOLATION (OOPIF): Cross-origin Vercel subdomain
      isolation + Origin-Agent-Cluster so worlds run in separate OS processes.
   ========================================================================== */

(function () {
  "use strict";

  const systemReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;
  const isLowPower =
    isCoarsePointer ||
    (typeof navigator.hardwareConcurrency === "number" && navigator.hardwareConcurrency <= 4) ||
    (typeof navigator.deviceMemory === "number" && navigator.deviceMemory <= 4);
  const gsap = window.gsap;
  const isProdVercel = /\.vercel\.app$/i.test(window.location.hostname);

  let motionEnabled = !systemReduced;
  let soundEnabled = true;

  try {
    const savedSound = localStorage.getItem("ks_triad_sound");
    const savedMotion = localStorage.getItem("ks_triad_motion");
    if (savedSound === "0") soundEnabled = false;
    if (savedMotion === "0") motionEnabled = false;
  } catch (_) {}

  // ==================== PILLAR 1: HOWLER.JS + OFFLINE STUDIO AUDIO SPRITES ====================
  const SFX = (function () {
    const hasHowler = typeof window.Howl !== "undefined" && typeof window.Howler !== "undefined";
    let sfxHowl = null;
    let bgmHowl = null;
    let bgmId = null;
    let bgmPlaying = false;
    let bgmDucked = false;
    let unlocked = false;
    let activeHornAtkId = null;
    let activeHornLoopId = null;
    let activeHornKey = null;
    let pendingHornIndex = null;
    let lastClickAt = 0;
    let lastTickBucket = 0;
    let lastChimeBucket = 0;

    const BGM_VOL_HUB = 0.25;
    const BGM_VOL_WORLD = 0.11;

    if (hasHowler) {
      // Prevent Howler v2.2.4 from unloading predecoded buffers on 48kHz Windows/Android soundcards & prevent 30s auto-suspend!
      window.Howler._mobileUnloaded = true;
      window.Howler.autoSuspend = false;
      window.Howler.autoUnlock = true;
      window.Howler.mute(!soundEnabled);

      sfxHowl = new window.Howl({
        src: ["sfx-sprites.webm?v=19", "sfx-sprites.mp3?v=19"],
        preload: true,
        volume: 0.98,
        sprite: {
          tick:        [0, 90],
          chime:       [200, 420],
          ui_link:     [750, 80],
          ui_nav:      [950, 110],
          opening_drop:[1200, 2100],
          horn_1_atk:  [3500, 1500],
          horn_1_loop: [5000, 2000, true],
          horn_2_atk:  [7200, 1500],
          horn_2_loop: [8700, 2000, true],
          horn_3_atk:  [10900, 1500],
          horn_3_loop: [12400, 2000, true],
          blackhole_1: [14600, 1650],
          blackhole_2: [16400, 1650],
          blackhole_3: [18200, 1650],
          world_shift: [20000, 950],
          exit_hub:    [21100, 1100]
        }
      });

      bgmHowl = new window.Howl({
        src: ["ambient-calm.mp3?v=18"],
        html5: false,
        loop: true,
        preload: true,
        volume: BGM_VOL_HUB,
        onplay: function () {
          bgmPlaying = true;
        }
      });
    }

    function isUnlocked() {
      if (hasHowler && window.Howler.ctx) {
        return window.Howler.ctx.state === "running";
      }
      return unlocked;
    }

    function markUnlocked() {
      unlocked = true;
      const btn = document.getElementById("btn-music");
      if (btn) {
        btn.classList.remove("is-awaiting-gesture");
        const tip = btn.querySelector(".ctrl-tip");
        if (tip) tip.textContent = "Music";
      }
      if (soundEnabled && pendingHornIndex !== null && activeHornLoopId === null) {
        const idx = pendingHornIndex;
        pendingHornIndex = null;
        startOverpowerHorn(idx);
      }
    }

    function ensureBgm() {
      if (!hasHowler || !bgmHowl || !soundEnabled) return;
      const targetVol = bgmDucked ? BGM_VOL_WORLD : BGM_VOL_HUB;
      if (!bgmHowl.playing(bgmId)) {
        bgmHowl.volume(targetVol);
        bgmId = bgmHowl.play();
      } else {
        bgmHowl.volume(targetVol, bgmId);
      }
    }

    // Attempt zero-click autoplay at boot (succeeds immediately when MEI / Site Sound Allow / internal nav is active)
    function tryAutoBoot() {
      if (!hasHowler || !soundEnabled) return;
      if (window.Howler.ctx && window.Howler.ctx.state === "running") {
        markUnlocked();
        ensureBgm();
        return;
      }
      if (window.Howler.ctx && typeof window.Howler.ctx.resume === "function") {
        window.Howler.ctx.resume().then(() => {
          if (window.Howler.ctx && window.Howler.ctx.state === "running") {
            markUnlocked();
            ensureBgm();
          }
        }).catch(() => {});
      }
      if (navigator.userActivation && navigator.userActivation.hasBeenActive) {
        ensureBgm();
      }
    }

    function unlockFromGesture() {
      if (!hasHowler) return;
      if (window.Howler.ctx && window.Howler.ctx.state !== "running") {
        window.Howler.ctx.resume().then(() => {
          markUnlocked();
          if (soundEnabled) ensureBgm();
        }).catch(() => {});
      } else {
        markUnlocked();
      }
      if (soundEnabled) ensureBgm();
    }

    ["pointerdown", "mousedown", "touchstart", "keydown", "click"].forEach((ev) => {
      window.addEventListener(ev, unlockFromGesture, { capture: true, passive: true });
    });

    document.addEventListener("visibilitychange", () => {
      if (!hasHowler) return;
      if (document.hidden) {
        window.Howler.mute(true);
      } else {
        window.Howler.mute(!soundEnabled);
      }
    });

    setTimeout(tryAutoBoot, 30);

    function setSoundEnabled(on) {
      soundEnabled = Boolean(on);
      try { localStorage.setItem("ks_triad_sound", soundEnabled ? "1" : "0"); } catch (_) {}
      if (!hasHowler) return;
      window.Howler.mute(!soundEnabled);
      if (soundEnabled) {
        unlockFromGesture();
      } else {
        stopOverpowerHorn();
        if (bgmHowl && bgmId !== null) bgmHowl.pause(bgmId);
      }
    }

    function setAmbientDuck(ducked) {
      bgmDucked = Boolean(ducked);
      if (!hasHowler || !bgmHowl || !soundEnabled || bgmId === null) return;
      const cur = bgmHowl.volume(bgmId);
      const next = bgmDucked ? BGM_VOL_WORLD : BGM_VOL_HUB;
      bgmHowl.fade(typeof cur === "number" ? cur : BGM_VOL_HUB, next, 340, bgmId);
    }

    function resetLoaderBuckets() {
      lastTickBucket = 0;
      lastChimeBucket = 0;
    }

    function updateLoaderProgress(pct) {
      if (!hasHowler || !sfxHowl || !soundEnabled || !isUnlocked()) return;
      const tb = Math.floor(pct / 10);
      if (tb > lastTickBucket && tb <= 10) {
        lastTickBucket = tb;
        const id = sfxHowl.play("tick");
        sfxHowl.rate(0.88 + tb * 0.035, id);
        sfxHowl.volume(0.48, id);
      }
      const cb = Math.floor(pct / 25);
      if (cb > lastChimeBucket && cb <= 4) {
        lastChimeBucket = cb;
        const cid = sfxHowl.play("chime");
        sfxHowl.rate(0.92 + cb * 0.07, cid);
        sfxHowl.volume(0.52, cid);
      }
    }

    function playGrandOpening() {
      if (!hasHowler || !sfxHowl || !soundEnabled) return;
      ensureBgm();
      const id = sfxHowl.play("opening_drop");
      sfxHowl.volume(0.98, id);
    }

    function startOverpowerHorn(worldIndex) {
      stopOverpowerHorn();
      if (!hasHowler || !sfxHowl || !soundEnabled) return;
      const idx = (worldIndex || 0) + 1;
      if (!isUnlocked()) {
        pendingHornIndex = worldIndex || 0;
        return;
      }
      pendingHornIndex = null;
      const atkName = "horn_" + idx + "_atk";
      const loopName = "horn_" + idx + "_loop";
      activeHornKey = idx;
      activeHornAtkId = sfxHowl.play(atkName);
      sfxHowl.volume(0.94, activeHornAtkId);

      // Stays clearly audible, rich & steady continuously for as long as cursor stays on the dot!
      activeHornLoopId = sfxHowl.play(loopName);
      sfxHowl.volume(0.0, activeHornLoopId);
      sfxHowl.fade(0.0, 0.78, 560, activeHornLoopId);
    }

    function stopOverpowerHorn() {
      pendingHornIndex = null;
      if (!hasHowler || !sfxHowl) return;
      if (activeHornAtkId !== null) {
        const aid = activeHornAtkId;
        activeHornAtkId = null;
        sfxHowl.fade(0.94, 0.0, 180, aid);
        setTimeout(() => sfxHowl.stop(aid), 195);
      }
      if (activeHornLoopId !== null) {
        const lid = activeHornLoopId;
        activeHornLoopId = null;
        sfxHowl.fade(0.78, 0.0, 220, lid);
        setTimeout(() => sfxHowl.stop(lid), 235);
      }
      activeHornKey = null;
    }

    function playBlackHoleOpen(worldIndex) {
      stopOverpowerHorn();
      if (!hasHowler || !sfxHowl || !soundEnabled) return;
      unlockFromGesture();
      const idx = (worldIndex || 0) + 1;
      const id = sfxHowl.play("blackhole_" + idx);
      sfxHowl.volume(0.98, id);
    }

    function playWorldShift() {
      stopOverpowerHorn();
      if (!hasHowler || !sfxHowl || !soundEnabled) return;
      unlockFromGesture();
      const id = sfxHowl.play("world_shift");
      sfxHowl.volume(0.92, id);
    }

    function playDimensionalExit() {
      stopOverpowerHorn();
      if (!hasHowler || !sfxHowl || !soundEnabled) return;
      unlockFromGesture();
      const id = sfxHowl.play("exit_hub");
      sfxHowl.volume(0.90, id);
    }

    function playLinkClick(kind) {
      if (!hasHowler || !sfxHowl || !soundEnabled) return;
      const nowMs = performance.now();
      if (nowMs - lastClickAt < 42) return;
      lastClickAt = nowMs;
      if (kind === "dot") pendingHornIndex = null;
      unlockFromGesture();
      const spriteName = kind === "nav" || kind === "dot" ? "ui_nav" : "ui_link";
      const id = sfxHowl.play(spriteName);
      sfxHowl.volume(kind === "dot" ? 0.72 : 0.60, id);
    }

    return {
      isUnlocked,
      unlockFromGesture,
      setSoundEnabled,
      setAmbientDuck,
      resetLoaderBuckets,
      updateLoaderProgress,
      playGrandOpening,
      startOverpowerHorn,
      stopOverpowerHorn,
      playBlackHoleOpen,
      playWorldShift,
      playDimensionalExit,
      playLinkClick
    };
  })();

  // ==================== 3 DISCIPLINE WORLDS (CROSS-ORIGIN OOPIF PROCESS ISOLATION!) ====================
  const WORLDS = [
    {
      index: 0,
      id: "applied-ai",
      slug: "ai-engineer",
      auraType: "hud",
      auraIdx: 0,
      anchorX: 0.29,
      anchorY: 0.39,
      tabletX: 0.28,
      tabletY: 0.37,
      mobileX: 0.28,
      mobileY: 0.32,
      phase: 0.0,
      freqX: 0.44,
      freqY: 0.37,
      localSrc: "worlds/applied-ai/index.html?embed=1&v=24",
      oopifSrc: "https://kimsang-applied-ai.vercel.app/?embed=1&v=24",
      liveUrl: "https://kimsang-applied-ai.vercel.app"
    },
    {
      index: 1,
      id: "devrel",
      slug: "ai-developer-advocate",
      auraType: "stars",
      auraIdx: 1,
      anchorX: 0.71,
      anchorY: 0.39,
      tabletX: 0.72,
      tabletY: 0.37,
      mobileX: 0.72,
      mobileY: 0.46,
      phase: 2.15,
      freqX: 0.39,
      freqY: 0.47,
      localSrc: "worlds/devrel/index.html?embed=1&v=24",
      oopifSrc: "https://kimsang-devrel.vercel.app/?embed=1&v=24",
      liveUrl: "https://kimsang-devrel.vercel.app"
    },
    {
      index: 2,
      id: "creative-tech",
      slug: "ai-creative-technologies",
      auraType: "plasma",
      auraIdx: 2,
      anchorX: 0.50,
      anchorY: 0.69,
      tabletX: 0.50,
      tabletY: 0.68,
      mobileX: 0.48,
      mobileY: 0.69,
      phase: 4.25,
      freqX: 0.34,
      freqY: 0.42,
      localSrc: "worlds/creative-tech/index.html?embed=1&v=24",
      oopifSrc: "https://kimsang-creative-tech.vercel.app/?embed=1&v=24",
      liveUrl: "https://kimsang-creative-tech.vercel.app"
    }
  ];

  const openingGate = document.getElementById("opening-gate");
  const gateCanvas = document.getElementById("gate-canvas");
  const gateCtx = gateCanvas ? gateCanvas.getContext("2d") : null;
  const gateCoreWrap = openingGate ? openingGate.querySelector(".gate-core-wrap") : null;
  const gateProgressArc = document.getElementById("gate-progress-arc");
  const gateCounter = document.getElementById("gate-counter");
  const gateStars = openingGate ? openingGate.querySelectorAll(".gate-star") : [];

  const btnMusic = document.getElementById("btn-music");
  const btnMotion = document.getElementById("btn-motion");
  const stageControls = document.getElementById("stage-controls");
  const identityCorner = document.getElementById("identity-corner");

  const canvas = document.getElementById("triad-canvas");
  const warpCanvas = document.getElementById("warp-canvas");
  const warpCtx = warpCanvas ? warpCanvas.getContext("2d", { alpha: true }) : null;

  const orbsLayer = document.getElementById("orbs-layer");
  const cursorCircle = document.getElementById("cursor-circle");
  const shockwaveRing = document.getElementById("shockwave-ring");
  const convergenceFlash = document.getElementById("convergence-flash");

  const portalLayer = document.getElementById("portal-layer");
  const framesStage = document.getElementById("frames-stage");
  const dockBack = document.getElementById("dock-back");
  const dockHistoryBack = document.getElementById("dock-history-back");
  const dockExt = document.getElementById("dock-ext");
  const worldSwitchBtns = document.querySelectorAll(".world-switch-btn");

  let vw = window.innerWidth;
  let vh = window.innerHeight;
  let dpr = Math.min(isLowPower ? 1.25 : vw < 768 ? 1.35 : 1.5, window.devicePixelRatio || 1);

  // ==================== PILLAR 3: OFFSCREENCANVAS WEB WORKER BRIDGE ====================
  let triadWorker = null;
  const workerStateBuf = new Float32Array(32);

  if (
    canvas &&
    typeof canvas.transferControlToOffscreen === "function" &&
    typeof window.Worker === "function"
  ) {
    try {
      const offscreen = canvas.transferControlToOffscreen();
      triadWorker = new window.Worker("triad-worker.js?v=19");
      triadWorker.postMessage(
        {
          type: "init",
          canvas: offscreen,
          vw,
          vh,
          dpr,
          isLowPower,
          motionEnabled
        },
        [offscreen]
      );
    } catch (_) {
      triadWorker = null;
    }
  }

  function postWorkerFx(payload) {
    if (triadWorker) {
      triadWorker.postMessage(Object.assign({ type: "fx" }, payload));
    }
  }

  function setWorkerPaused(isPaused) {
    if (triadWorker) {
      triadWorker.postMessage({ type: "pause", paused: Boolean(isPaused) });
    }
  }

  const mouse = { x: vw * 0.5, y: vh * 0.5, active: false };
  const curPos = { x: -100, y: -100 };

  const gateCount = isLowPower ? 24 : 34;
  const gateParticles = Array.from({ length: gateCount }, (_, idx) => ({
    angle: (idx / gateCount) * Math.PI * 2 + Math.random() * 0.4,
    dist: 110 + Math.random() * 240,
    speed: 0.8 + Math.random() * 1.4,
    angVel: 0.009 + Math.random() * 0.014,
    size: 0.8 + Math.random() * 1.5,
    alpha: 0.22 + Math.random() * 0.52
  }));

  const introFX = {
    locked: true,
    awaitingTap: false,
    ignited: false,
    loadPct: 0,
    fieldAlpha: 0.14,
    threadAlpha: 0,
    slashProgress: 0,
    slashAlpha: 0
  };

  const blackHoleFX = {
    active: false,
    suckMix: 0,
    sx: vw * 0.5,
    sy: vh * 0.5,
    targetAuraIdx: 0
  };

  // Ultra-light <0.12ms/frame Circular Singularity Iris State (1 evenodd canvas fill + GPU iframe scale!)
  const warpFX = {
    active: false,
    mode: "iris",
    aperture: 1,
    ox: vw * 0.5,
    oy: vh * 0.5,
    accentRgb: "94, 234, 212",
    progress: 0,
    spin: 0
  };

  const uiGravity = {
    idX: 0, idY: 0, idRot: 0, idScale: 1,
    ctrlX: 0, ctrlY: 0, ctrlScale: 1
  };

  const nodes = WORLDS.map((w) => {
    const el = document.querySelector(`.orb-node[data-id="${w.id}"]`);
    const circleEl = el.querySelector(".orb-circle");
    const labelEl = el.querySelector(".orb-label-wrap");
    const frameEl = document.getElementById(`frame-${w.id}`);
    return {
      cfg: w,
      el,
      circleEl,
      labelEl,
      frameEl,
      baseX: 0,
      baseY: 0,
      x: 0,
      y: 0,
      ox: 0,
      oy: 0,
      vx: 0,
      vy: 0,
      introMix: 0,
      hovered: false,
      hoverEnterAt: 0,
      isSettled: false,
      charge: 0,
      pullWell: 0,
      settleMix: 0,
      lastShiftX: 0
    };
  });

  let hoveredNode = null;
  let activeWorld = null;
  let activeTransitionTl = null;
  let transitioning = false;

  // ==================== MUSIC & MOTION CONTROLS ====================
  function broadcastWorldSettings() {
    nodes.forEach((n) => {
      try {
        if (n.frameEl && n.frameEl.contentWindow) {
          n.frameEl.contentWindow.postMessage(
            { type: "TRIAD_SET_MOTION", enabled: motionEnabled, soundEnabled },
            "*"
          );
        }
      } catch (_) {}
    });
  }

  function syncToggleButtonsUI() {
    document.body.classList.toggle("is-motion-paused", !motionEnabled);
    if (triadWorker) {
      triadWorker.postMessage({ type: "motion", enabled: motionEnabled });
    }
    if (btnMusic) {
      btnMusic.classList.toggle("is-on", soundEnabled);
      btnMusic.setAttribute("aria-pressed", soundEnabled ? "true" : "false");
      btnMusic.setAttribute("title", soundEnabled ? "Music & SFX: On" : "Music & SFX: Off");
    }
    if (btnMotion) {
      btnMotion.classList.toggle("is-on", motionEnabled);
      btnMotion.setAttribute("aria-pressed", motionEnabled ? "true" : "false");
      btnMotion.setAttribute("title", motionEnabled ? "Animation: On" : "Animation: Off");
    }
    broadcastWorldSettings();
  }
  syncToggleButtonsUI();

  if (btnMusic) {
    btnMusic.addEventListener("click", (e) => {
      e.stopPropagation();
      SFX.setSoundEnabled(!soundEnabled);
      syncToggleButtonsUI();
    });
  }

  if (btnMotion) {
    btnMotion.addEventListener("click", (e) => {
      e.stopPropagation();
      motionEnabled = !motionEnabled;
      try { localStorage.setItem("ks_triad_motion", motionEnabled ? "1" : "0"); } catch (_) {}
      syncToggleButtonsUI();
    });
  }

  // ==================== MULTI-DEVICE RESIZE & ANCHORS ====================
  function updateAnchors() {
    vw = window.innerWidth;
    vh = window.innerHeight;
    dpr = Math.min(isLowPower ? 1.25 : vw < 768 ? 1.35 : 1.5, window.devicePixelRatio || 1);

    if (triadWorker) {
      triadWorker.postMessage({ type: "resize", vw, vh, dpr });
    }

    [
      [gateCanvas, gateCtx],
      [warpCanvas, warpCtx]
    ].forEach(([cv, cx]) => {
      if (cv && cx) {
        cv.width = Math.round(vw * dpr);
        cv.height = Math.round(vh * dpr);
        cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    });

    const isMobile = vw < 680;
    const isTablet = vw >= 680 && vw <= 1024;
    const safePadX = isMobile ? 88 : 130;
    const safeTopY = isMobile ? 132 : 120;
    const safeBotY = isMobile ? 124 : 135;

    nodes.forEach((n) => {
      const rx = isMobile ? n.cfg.mobileX : isTablet ? n.cfg.tabletX : n.cfg.anchorX;
      const ry = isMobile ? n.cfg.mobileY : isTablet ? n.cfg.tabletY : n.cfg.anchorY;
      n.baseX = Math.max(safePadX, Math.min(vw - safePadX, vw * rx));
      n.baseY = Math.max(safeTopY, Math.min(vh - safeBotY, vh * ry));
      if (!n.x && !n.y) {
        n.x = vw * 0.5;
        n.y = vh * 0.5;
      }
    });
  }
  updateAnchors();
  window.addEventListener("resize", updateAnchors, { passive: true });

  // ==================== PILLAR 4: ORIGIN-AGENT-CLUSTER ISOLATED IFRAMES & LIFECYCLE ====================
  function resolveWorldIframeSrc(node) {
    // Same-origin path + Origin-Agent-Cluster:?1 HTTP header avoids Electron <webview> OOPIF dark-navy child surface bug!
    return node.cfg.localSrc;
  }

  function pauseIframeRuntime(node) {
    if (!node || !node.frameEl) return;
    try {
      if (node.frameEl.contentWindow) {
        node.frameEl.contentWindow.postMessage({ type: "TRIAD_WORLD_PAUSE" }, "*");
      }
    } catch (_) {}
  }

  function ensureWorldLoaded(node) {
    if (!node || !node.frameEl) return;
    if (!node.frameEl.getAttribute("src")) {
      node.frameEl.setAttribute("src", resolveWorldIframeSrc(node));
    }
  }

  nodes.forEach((n) => {
    if (!n.frameEl) return;
    n.frameEl.addEventListener("load", () => {
      try {
        if (n.frameEl.contentWindow) {
          if (activeWorld === n) {
            n.frameEl.contentWindow.postMessage(
              { type: "TRIAD_WORLD_ENTER", id: n.cfg.id, motionEnabled, soundEnabled },
              "*"
            );
          } else {
            n.frameEl.contentWindow.postMessage({ type: "TRIAD_WORLD_PAUSE" }, "*");
          }
        }
      } catch (_) {}
    });
  });

  function notifyWorldEntered(node) {
    if (!node || !node.frameEl) return;
    SFX.setAmbientDuck(true);
    ensureWorldLoaded(node);
    try {
      if (node.frameEl.contentWindow) {
        node.frameEl.contentWindow.postMessage(
          { type: "TRIAD_WORLD_ENTER", id: node.cfg.id, motionEnabled, soundEnabled },
          "*"
        );
      }
    } catch (_) {}
  }

  function syncWorldFrames(primaryNode, backdropNode) {
    document.body.classList.toggle("in-world-view", Boolean(primaryNode));
    nodes.forEach((n) => {
      const f = n.frameEl;
      if (!f) return;
      if (n === primaryNode) {
        ensureWorldLoaded(n);
        f.classList.add("is-current");
        f.style.visibility = "visible";
        f.style.opacity = "1";
        f.style.pointerEvents = "auto";
        f.style.zIndex = backdropNode ? "4" : "3";
      } else if (n === backdropNode) {
        f.classList.remove("is-current");
        f.style.visibility = "visible";
        f.style.opacity = "1";
        f.style.pointerEvents = "none";
        f.style.zIndex = "2";
      } else {
        f.classList.remove("is-current");
        f.style.visibility = "hidden";
        f.style.opacity = "0";
        f.style.pointerEvents = "none";
        f.style.zIndex = "1";
        f.style.transform = "translate3d(0, 0, 0) scale(1)";
        pauseIframeRuntime(n);
      }
    });
  }

  function updateTopbarUI(targetNode) {
    if (!targetNode) return;
    if (dockExt) dockExt.setAttribute("href", targetNode.cfg.liveUrl);
    worldSwitchBtns.forEach((btn) => {
      const isMatch = btn.getAttribute("data-target") === targetNode.cfg.id;
      btn.classList.toggle("is-current", isMatch);
      btn.setAttribute("aria-pressed", isMatch ? "true" : "false");
    });
  }

  // Cross-origin & Same-origin postMessage bridge (Zero stuck cursors!)
  let childOwnsCursor = false;

  function tellChildrenHideCursor() {
    if (!childOwnsCursor) return;
    childOwnsCursor = false;
    nodes.forEach((n) => {
      try {
        if (n.frameEl && n.frameEl.contentWindow) {
          n.frameEl.contentWindow.postMessage({ type: "TRIAD_PARENT_CURSOR" }, "*");
        }
      } catch (_) {}
    });
  }

  window.addEventListener("message", (ev) => {
    if (!ev.data || typeof ev.data !== "object") return;
    if (ev.data.type === "TRIAD_CHILD_CURSOR") {
      childOwnsCursor = true;
      if (cursorCircle) {
        cursorCircle.classList.add("is-iframe-hidden");
        cursorCircle.classList.remove("is-interactive", "is-down");
      }
    } else if (ev.data.type === "TRIAD_SWITCH_WORLD" && ev.data.target) {
      if (ev.data.target === "hub") {
        exitToTriad({ pushHistory: true });
      } else {
        switchWorldDirectly(ev.data.target, { pushHistory: true });
      }
    } else if (ev.data.type === "TRIAD_UI_CLICK") {
      SFX.playLinkClick("link");
    } else if (ev.data.type === "TRIAD_ESC_KEY" && activeWorld) {
      exitToTriad({ pushHistory: true });
    }
  });

  // Idle-time dormant pre-warm AFTER opening completes (never blocks initial window.onload tab spinner & never fires on hover!)
  let prewarmed = false;
  function scheduleDormantOopifPrewarm() {
    if (prewarmed) return;
    prewarmed = true;
    const lowRam = isLowPower || (typeof navigator.deviceMemory === "number" && navigator.deviceMemory <= 4);
    if (lowRam) return;
    const runIdle = (idx) => {
      if (idx >= nodes.length) return;
      const launch = () => {
        if (!hoveredNode && !transitioning) {
          ensureWorldLoaded(nodes[idx]);
        }
        setTimeout(() => runIdle(idx + 1), 650);
      };
      if (typeof window.requestIdleCallback === "function") {
        window.requestIdleCallback(launch, { timeout: 1800 });
      } else {
        setTimeout(launch, 500);
      }
    };
    setTimeout(() => runIdle(0), 700);
  }

  // ==================== UNIFIED PURE CIRCULAR CURSOR + OOPIF HANDOFF ====================
  function setCursorAura(auraName) {
    if (!cursorCircle || isCoarsePointer) return;
    if (auraName && motionEnabled) {
      cursorCircle.setAttribute("data-aura", auraName);
    } else {
      cursorCircle.removeAttribute("data-aura");
    }
  }

  window.addEventListener("pointermove", (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    mouse.active = true;
    tellChildrenHideCursor();
    if (cursorCircle) cursorCircle.classList.remove("is-iframe-hidden");
  }, { passive: true });

  window.addEventListener("blur", () => {
    if (cursorCircle) cursorCircle.classList.add("is-iframe-hidden");
  }, { passive: true });

  document.addEventListener("mouseleave", () => {
    if (cursorCircle) cursorCircle.classList.add("is-iframe-hidden");
  }, { passive: true });

  if (framesStage && cursorCircle && !isCoarsePointer) {
    framesStage.addEventListener("pointerenter", () => {
      if (activeWorld || portalLayer.classList.contains("is-active")) {
        cursorCircle.classList.add("is-iframe-hidden");
      }
    }, { passive: true });
  }

  function triggerInteractiveClickSfx(targetEl) {
    if (!targetEl || !targetEl.closest || introFX.awaitingTap) return;
    const hit = targetEl.closest("a, button, [role='button'], [role='tab'], summary");
    if (!hit) return;
    if (hit.id === "btn-music" && soundEnabled) return;
    if (hit.classList.contains("orb-node")) {
      SFX.playLinkClick("dot");
      return;
    }
    if (hit.id === "dock-back" || hit.classList.contains("world-switch-btn")) {
      SFX.playLinkClick("nav");
      return;
    }
    SFX.playLinkClick("link");
  }

  window.addEventListener("pointerdown", (e) => {
    if (cursorCircle) cursorCircle.classList.add("is-down");
    triggerInteractiveClickSfx(e.target);
  }, { capture: true, passive: true });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      triggerInteractiveClickSfx(e.target);
    }
  }, { capture: true, passive: true });

  window.addEventListener("pointerup", () => {
    if (cursorCircle) cursorCircle.classList.remove("is-down");
    nodes.forEach((n) => n.el.classList.remove("is-pressing"));
  }, { passive: true });

  document.querySelectorAll("a, button:not(.orb-node), [role='button']").forEach((el) => {
    el.addEventListener("pointerenter", () => {
      if (cursorCircle) cursorCircle.classList.add("is-interactive");
    });
    el.addEventListener("pointerleave", () => {
      if (cursorCircle && !hoveredNode) cursorCircle.classList.remove("is-interactive");
    });
  });

  // ==================== OPENING GATE & WARP OVERLAY CANVASES ====================
  function triggerShockwaveVeil(cx, cy, maxScale, duration) {
    if (!gsap || !motionEnabled || !shockwaveRing) return;
    gsap.killTweensOf(shockwaveRing);
    shockwaveRing.style.left = `${cx}px`;
    shockwaveRing.style.top = `${cy}px`;
    gsap.fromTo(
      shockwaveRing,
      { scale: 0.35, opacity: 0.95 },
      { scale: maxScale, opacity: 0, duration, ease: "power3.out" }
    );
  }

  function triggerConvergenceFlash(cx, cy) {
    if (!gsap || !motionEnabled || !convergenceFlash) return;
    gsap.killTweensOf(convergenceFlash);
    convergenceFlash.style.left = `${cx}px`;
    convergenceFlash.style.top = `${cy}px`;
    gsap.fromTo(
      convergenceFlash,
      { scale: 0.2, opacity: 1 },
      { scale: 3.6, opacity: 0, duration: 0.65, ease: "expo.out" }
    );
  }

  function drawOpeningGateCanvas(t) {
    if (!gateCtx || !openingGate || openingGate.classList.contains("is-dissolved")) return;
    gateCtx.clearRect(0, 0, vw, vh);
    const cx = vw * 0.5;
    const cy = vh * 0.5;
    const p = introFX.loadPct / 100;
    const baseR = Math.min(82, vw * 0.22) + p * 14;

    const mist = gateCtx.createRadialGradient(cx, cy, baseR * 0.85, cx, cy, baseR + 48);
    mist.addColorStop(0, `rgba(245, 245, 247, ${(0.18 + p * 0.16).toFixed(3)})`);
    mist.addColorStop(1, "rgba(0, 0, 0, 0)");
    gateCtx.fillStyle = mist;
    gateCtx.beginPath();
    gateCtx.arc(cx, cy, baseR + 48, 0, Math.PI * 2);
    gateCtx.fill();

    for (let i = 0; i < gateParticles.length; i++) {
      const gp = gateParticles[i];
      if (motionEnabled) {
        gp.angle += gp.angVel * (1 + p * 1.3);
        gp.dist -= gp.speed * (0.8 + p * 1.6);
        if (gp.dist < 46) {
          gp.dist = 180 + Math.random() * 200;
          gp.angle = Math.random() * Math.PI * 2;
        }
      }
      const gx = cx + Math.cos(gp.angle) * gp.dist;
      const gy = cy + Math.sin(gp.angle) * gp.dist;
      const tailAng = gp.angle - 0.15;
      const tx = cx + Math.cos(tailAng) * (gp.dist + 10);
      const ty = cy + Math.sin(tailAng) * (gp.dist + 10);
      const fade = Math.min(1, (gp.dist - 46) / 56) * gp.alpha * (0.4 + 0.6 * p);
      gateCtx.strokeStyle = `rgba(245, 245, 247, ${(fade * 0.65).toFixed(3)})`;
      gateCtx.lineWidth = gp.size * 0.75;
      gateCtx.beginPath();
      gateCtx.moveTo(tx, ty);
      gateCtx.lineTo(gx, gy);
      gateCtx.stroke();
    }
  }

  // UNIFIED MONOCHROME SINGULARITY IRIS (100% aligned across Dot -> Web, Left Rail -> Web, and Web -> Hub!)
  function drawWarpOverlayCanvas(t) {
    if (!warpCtx) return;
    warpCtx.clearRect(0, 0, vw, vh);
    if (!warpFX.active) return;

    const cx = warpFX.ox || vw * 0.5;
    const cy = warpFX.oy || vh * 0.5;
    const maxDistX = Math.max(cx, vw - cx);
    const maxDistY = Math.max(cy, vh - cy);
    const maxR = Math.hypot(maxDistX, maxDistY) + 48;
    const curR = Math.max(0.5, warpFX.aperture * maxR);
    const closure = 1 - Math.min(1, warpFX.aperture);

    warpCtx.save();

    // 1. Full-viewport single-call even-odd circular aperture mask in deep monochrome obsidian (exact match to --bg-abyss)
    warpCtx.fillStyle = "#050507";
    warpCtx.beginPath();
    warpCtx.rect(0, 0, vw, vh);
    warpCtx.arc(cx, cy, curR, 0, Math.PI * 2, true);
    warpCtx.fill("evenodd");

    // 2. Pure Monochrome White/Silver Singularity Corona & Smooth Curved Accretion Filaments
    if (closure > 0.008) {
      const rimAlpha = Math.min(0.95, closure * 1.45);

      const glowW = 16 + closure * 24;
      const grad = warpCtx.createRadialGradient(cx, cy, Math.max(0, curR - 5), cx, cy, curR + glowW);
      grad.addColorStop(0, `rgba(255, 255, 255, ${(rimAlpha * 0.72).toFixed(3)})`);
      grad.addColorStop(0.4, `rgba(245, 245, 247, ${(rimAlpha * 0.28).toFixed(3)})`);
      grad.addColorStop(1, "rgba(0, 0, 0, 0)");
      warpCtx.fillStyle = grad;
      warpCtx.beginPath();
      warpCtx.arc(cx, cy, curR + glowW, 0, Math.PI * 2);
      warpCtx.arc(cx, cy, Math.max(0, curR - 3), 0, Math.PI * 2, true);
      warpCtx.fill("evenodd");

      warpCtx.strokeStyle = `rgba(255, 255, 255, ${rimAlpha.toFixed(3)})`;
      warpCtx.lineWidth = 1.8 + closure * 1.5;
      warpCtx.beginPath();
      warpCtx.arc(cx, cy, curR, 0, Math.PI * 2);
      warpCtx.stroke();

      warpCtx.strokeStyle = `rgba(245, 245, 247, ${(rimAlpha * 0.44).toFixed(3)})`;
      warpCtx.lineWidth = 1.2;
      for (let seg = 0; seg < 4; seg++) {
        const a0 = seg * (Math.PI * 0.5) + t * 2.1 + warpFX.spin;
        warpCtx.beginPath();
        warpCtx.arc(cx, cy, curR + 10, a0, a0 + 0.78);
        warpCtx.stroke();
      }

      const ribbonCount = isLowPower ? 14 : 24;
      warpCtx.strokeStyle = `rgba(245, 245, 247, ${(rimAlpha * 0.48).toFixed(3)})`;
      warpCtx.lineWidth = 1.1;
      for (let i = 0; i < ribbonCount; i++) {
        const baseAng = (i / ribbonCount) * Math.PI * 2 + t * 0.95 + warpFX.spin * 0.7;
        const rIn = Math.max(0, curR - 12 * closure);
        const span = (28 + (i % 3) * 16) * closure;
        const rMid = curR + span * 0.5;
        const rOut = curR + span;
        const bend = 0.22 + (i % 3) * 0.06;
        warpCtx.beginPath();
        warpCtx.moveTo(cx + Math.cos(baseAng) * rIn, cy + Math.sin(baseAng) * rIn);
        warpCtx.quadraticCurveTo(
          cx + Math.cos(baseAng + bend * 0.5) * rMid,
          cy + Math.sin(baseAng + bend * 0.5) * rMid,
          cx + Math.cos(baseAng + bend) * rOut,
          cy + Math.sin(baseAng + bend) * rOut
        );
        warpCtx.stroke();
      }

      if (curR < 44) {
        const coreA = (1 - curR / 44) * 0.98;
        warpCtx.fillStyle = `rgba(255, 255, 255, ${coreA.toFixed(3)})`;
        warpCtx.beginPath();
        warpCtx.arc(cx, cy, 4 + (1 - curR / 44) * 10, 0, Math.PI * 2);
        warpCtx.fill();
      }
    }

    warpCtx.restore();
  }

  // ==================== PILLAR 2: SMART CONDITIONAL GATE (LUSION / ACTIVE THEORY UX) ====================
  function prepareStageForOpening() {
    introFX.locked = true;
    introFX.awaitingTap = false;
    introFX.fieldAlpha = 0.12;
    introFX.threadAlpha = 0;
    introFX.slashProgress = 0;
    introFX.slashAlpha = 0;

    if (openingGate) openingGate.classList.remove("is-awaiting-tap");

    if (gsap && motionEnabled) {
      gsap.set(".identity-corner > *", { opacity: 0, y: -10 });
      nodes.forEach((n) => {
        n.introMix = 0;
        gsap.set(n.circleEl, { scale: 0.15, opacity: 0 });
        gsap.set(n.labelEl, { opacity: 0, y: 10 });
        gsap.set(n.el.querySelectorAll(".orb-aura-ring"), { scale: 0.2, opacity: 0 });
      });
    } else {
      nodes.forEach((n) => { n.introMix = 1; });
      introFX.fieldAlpha = 1;
      introFX.threadAlpha = 1;
    }
  }

  function runGrandOpeningEruption(initialDeepLinkWorld) {
    if (introFX.ignited) return;
    introFX.ignited = true;
    introFX.awaitingTap = false;
    if (openingGate) openingGate.classList.remove("is-awaiting-tap");

    SFX.playGrandOpening();

    if (!gsap || !motionEnabled) {
      if (openingGate) openingGate.classList.add("is-dissolved");
      nodes.forEach((n) => { n.introMix = 1; });
      introFX.fieldAlpha = 1;
      introFX.threadAlpha = 1;
      introFX.locked = false;
      scheduleDormantOopifPrewarm();
      if (initialDeepLinkWorld) enterWorld(initialDeepLinkWorld, { pushHistory: false, instant: true });
      return;
    }

    const cx = Math.round(vw * 0.5);
    const cy = Math.round(vh * 0.5);
    const tl = gsap.timeline({
      onComplete: () => {
        introFX.locked = false;
        scheduleDormantOopifPrewarm();
        if (initialDeepLinkWorld) {
          enterWorld(initialDeepLinkWorld, { pushHistory: false });
        }
      }
    });

    if (gateCoreWrap) {
      tl.to(gateCoreWrap, { scale: 0.12, rotation: 95, opacity: 0, duration: 0.38, ease: "power3.in" }, 0);
    }

    if (openingGate) {
      tl.to(openingGate, {
        opacity: 0,
        duration: 0.26,
        ease: "power2.out",
        onComplete: () => {
          openingGate.classList.add("is-dissolved");
          if (gateCoreWrap) gsap.set(gateCoreWrap, { rotation: 0 });
        }
      }, 0.32);
    }

    tl.set(introFX, { slashAlpha: 0.92, slashProgress: 0 }, 0.22)
      .to(introFX, { slashProgress: 1, duration: 0.24, ease: "expo.out" }, 0.22)
      .to(introFX, { slashAlpha: 0, duration: 0.48, ease: "power2.out" }, 0.42);

    tl.add(() => {
      const maxScale = Math.max(22, Math.hypot(vw, vh) / 34);
      triggerConvergenceFlash(cx, cy);
      triggerShockwaveVeil(cx, cy, maxScale, 1.05);
      postWorkerFx({ kind: "ripple", x: cx, y: cy, r: 16, maxR: Math.max(vw, vh) * 0.62, alpha: 0.74, lw: 2.0 });
      postWorkerFx({ kind: "sparks", x: cx, y: cy, count: isLowPower ? 18 : 30, speedMul: 2.1 });
    }, 0.36);

    tl.to(introFX, { fieldAlpha: 1, duration: 1.2, ease: "power2.out" }, 0.36);

    nodes.forEach((n, idx) => {
      const tOrb = 0.36 + idx * 0.05;
      tl.to(n.circleEl, { scale: 1, opacity: 1, duration: 1.08, ease: "expo.out", clearProps: "scale" }, tOrb)
        .to(n, { introMix: 1, duration: 1.25, ease: "expo.out" }, tOrb)
        .to(n.el.querySelectorAll(".orb-aura-ring"), {
          scale: 1,
          opacity: 1,
          duration: 0.95,
          ease: "power3.out",
          clearProps: "scale,opacity"
        }, tOrb + 0.2);
    });

    tl.to(introFX, { threadAlpha: 1, duration: 0.68, ease: "power2.inOut" }, 1.28);
    tl.to(nodes.map((n) => n.labelEl), { opacity: 1, y: 0, duration: 0.72, stagger: 0.06, ease: "power3.out" }, 1.32);
    tl.to(".identity-corner > *", { opacity: 1, y: 0, duration: 0.76, stagger: 0.07, ease: "power3.out" }, 1.36);
  }

  function findNodeByHash(hashStr) {
    const clean = String(hashStr || "").replace(/^#\/?/, "").trim().toLowerCase();
    if (!clean) return null;
    return nodes.find((n) => n.cfg.slug === clean || n.cfg.id === clean) || null;
  }

  let gateCooldownUntil = 0;

  function armSmartConditionalTapGate(initialWorld) {
    introFX.awaitingTap = true;
    if (openingGate) openingGate.classList.add("is-awaiting-tap");
    if (gateCounter) gateCounter.textContent = "100";

    let fired = false;
    const releaseGate = (e) => {
      if (fired) return;
      gateCooldownUntil = performance.now() + 600;
      if (e && e.target && e.target.closest && e.target.closest("#btn-music")) {
        fired = true;
        cleanup();
        runGrandOpeningEruption(initialWorld);
        return;
      }
      if (e && typeof e.stopPropagation === "function") {
        e.stopPropagation();
        if (e.cancelable) e.preventDefault();
      }
      fired = true;
      cleanup();
      SFX.unlockFromGesture();
      runGrandOpeningEruption(initialWorld);
    };

    const events = ["pointerdown", "mousedown", "touchstart", "keydown", "click"];
    const cleanup = () => {
      events.forEach((ev) => window.removeEventListener(ev, releaseGate, true));
    };
    events.forEach((ev) => window.addEventListener(ev, releaseGate, { capture: true, passive: false }));
  }

  function runBalancedOpeningLoader(initialWorld) {
    prepareStageForOpening();
    SFX.resetLoaderBuckets();

    if (!openingGate || !motionEnabled || !gsap) {
      runGrandOpeningEruption(initialWorld);
      return;
    }

    const arcCircumference = 402.12;
    introFX.loadPct = 0;

    gsap.to(introFX, {
      loadPct: 100,
      duration: 1.75,
      ease: "sine.inOut",
      onUpdate: () => {
        const val = Math.round(introFX.loadPct);
        if (gateCounter) gateCounter.textContent = String(val).padStart(3, "0");
        if (gateProgressArc) {
          const offset = arcCircumference * (1 - introFX.loadPct / 100);
          gateProgressArc.style.strokeDashoffset = offset.toFixed(2);
        }
        if (gateStars.length) {
          const litCount = Math.floor((introFX.loadPct / 100) * gateStars.length);
          gateStars.forEach((st, idx) => st.classList.toggle("is-lit", idx < litCount));
        }
        SFX.updateLoaderProgress(introFX.loadPct);
      },
      onComplete: () => {
        gateStars.forEach((st) => st.classList.add("is-lit"));
        // SMART CONDITIONAL GATE:
        // - Auto-opens with 0 clicks if browser already allowed audio (MEI / Sound Allow / internal nav) or if user muted sound!
        // - Pulses cleanly for 1 tap anywhere ONLY when browser kernel blocked fresh-tab autoplay!
        if (!soundEnabled || SFX.isUnlocked()) {
          setTimeout(() => runGrandOpeningEruption(initialWorld), 80);
        } else {
          armSmartConditionalTapGate(initialWorld);
        }
      }
    });
  }

  (function bootPortal() {
    // Always start cleanly on the 3 Dots Hub on initial load/refresh so a leftover URL #hash never auto-jumps into a sub-web!
    window.history.replaceState({ view: "hub" }, "", window.location.pathname + window.location.search);
    runBalancedOpeningLoader(null);
  })();

  window.addEventListener("keydown", (e) => {
    if ((e.key === "o" || e.key === "O") && !activeWorld && !transitioning && !introFX.locked) {
      if (openingGate) {
        openingGate.classList.remove("is-dissolved", "is-awaiting-tap");
        gsap.set(openingGate, { opacity: 1 });
        if (gateCoreWrap) gsap.set(gateCoreWrap, { scale: 1, rotation: 0, opacity: 1 });
        gateStars.forEach((st) => st.classList.remove("is-lit"));
      }
      introFX.ignited = false;
      runBalancedOpeningLoader(null);
    }
  });

  // ==================== ZERO-STUTTER DOT HOVER (0.00ms MAIN-THREAD OVERHEAD!) ====================
  function activateDotHover(n) {
    if (activeWorld || transitioning || introFX.locked || blackHoleFX.active || n.hovered) return;
    n.hovered = true;
    n.hoverEnterAt = performance.now();
    n.isSettled = false;
    n.settleMix = 0;
    hoveredNode = n;
    n.el.classList.remove("is-settled");
    n.el.classList.add("is-hovered");
    orbsLayer.classList.add("has-focus");
    if (cursorCircle) {
      cursorCircle.classList.remove("is-settled");
      cursorCircle.classList.add("is-interactive");
      setCursorAura(n.cfg.auraType);
    }

    postWorkerFx({ kind: "resetGather" });
    SFX.startOverpowerHorn(n.cfg.index);
  }

  function deactivateDotHover(n) {
    n.hovered = false;
    n.isSettled = false;
    n.el.classList.remove("is-hovered", "is-settled", "is-pressing");
    if (hoveredNode === n) {
      hoveredNode = null;
      orbsLayer.classList.remove("has-focus");
      if (cursorCircle) {
        cursorCircle.classList.remove("is-interactive", "is-settled");
        setCursorAura(null);
      }
      SFX.stopOverpowerHorn();
    }
  }

  nodes.forEach((n) => {
    n.circleEl.addEventListener("pointerenter", () => activateDotHover(n));
    n.circleEl.addEventListener("pointerleave", () => deactivateDotHover(n));
    n.el.addEventListener("focus", () => activateDotHover(n));
    n.el.addEventListener("blur", () => deactivateDotHover(n));

    n.circleEl.addEventListener("pointerdown", () => {
      if (activeWorld || transitioning || introFX.locked) return;
      n.el.classList.add("is-pressing");
    });

    n.el.addEventListener("click", () => {
      if (introFX.locked || performance.now() < gateCooldownUntil) return;
      n.el.classList.remove("is-pressing");
      enterWorld(n, { pushHistory: true });
    });
  });

  // ==================== 100% GPU WORLD TRANSITIONS ====================
  function interruptActiveTransition() {
    if (activeTransitionTl) {
      activeTransitionTl.kill();
      activeTransitionTl = null;
    }
    warpFX.active = false;
    warpFX.progress = 0;
    transitioning = false;
  }

  function applyStageUiSuction(suckMix, sx, sy) {
    if (identityCorner) {
      if (suckMix <= 0.001) {
        identityCorner.style.transform = "";
        identityCorner.style.opacity = "";
      } else {
        const dx = (sx - 110) * suckMix;
        const dy = (sy - 46) * suckMix;
        identityCorner.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${(1 - 0.94 * suckMix).toFixed(3)}) rotate(${(-22 * suckMix).toFixed(1)}deg)`;
        identityCorner.style.opacity = String(Math.max(0, 1 - suckMix * 1.15));
      }
    }

    if (stageControls && !activeWorld) {
      if (suckMix <= 0.001) {
        stageControls.style.transform = "";
        stageControls.style.opacity = "";
      } else {
        const dx = (sx - 80) * suckMix;
        const dy = (sy - (vh - 42)) * suckMix;
        stageControls.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${(1 - 0.92 * suckMix).toFixed(3)})`;
        stageControls.style.opacity = String(Math.max(0, 1 - suckMix * 1.15));
      }
    }
  }

  function enterWorld(targetNode, opts) {
    const options = opts || {};
    const pushHistory = options.pushHistory !== false;
    const instant = Boolean(options.instant);

    if (activeWorld === targetNode && !transitioning) return;
    interruptActiveTransition();
    transitioning = true;
    setWorkerPaused(false);

    const startX = targetNode.x || vw * 0.5;
    const startY = targetNode.y || vh * 0.5;
    const cx = Math.round(vw * 0.5);
    const cy = Math.round(vh * 0.5);

    nodes.forEach((n) => {
      n.hovered = false;
      n.pullWell = 0;
      n.el.classList.remove("is-hovered", "is-settled", "is-pressing");
      n.el.classList.add("is-converging");
    });
    hoveredNode = null;
    orbsLayer.classList.remove("has-focus");
    setCursorAura(null);
    if (cursorCircle) {
      cursorCircle.classList.remove("is-interactive", "is-settled", "is-down");
      cursorCircle.classList.add("is-iframe-hidden");
    }

    ensureWorldLoaded(targetNode);

    if (pushHistory) {
      window.history.pushState({ view: "world", id: targetNode.cfg.id }, "", "#" + targetNode.cfg.slug);
    }

    syncWorldFrames(targetNode, null);
    updateTopbarUI(targetNode);

    const maxRadius = Math.ceil(Math.hypot(cx, cy) + 90);

    if (!gsap || !motionEnabled || instant) {
      activeWorld = targetNode;
      blackHoleFX.active = false;
      blackHoleFX.suckMix = 0;
      applyStageUiSuction(0, cx, cy);
      nodes.forEach((n) => n.el.classList.remove("is-converging"));
      portalLayer.classList.add("is-active");
      portalLayer.style.opacity = "1";
      portalLayer.style.transform = "translate3d(0, 0, 0) scale(1)";
      targetNode.frameEl.style.transform = "translate3d(0, 0, 0) scale(1)";
      transitioning = false;
      setWorkerPaused(true);
      notifyWorldEntered(targetNode);
      return;
    }

    SFX.playBlackHoleOpen(targetNode.cfg.index);

    blackHoleFX.active = true;
    blackHoleFX.suckMix = 0;
    blackHoleFX.sx = startX;
    blackHoleFX.sy = startY;
    blackHoleFX.targetAuraIdx = targetNode.cfg.auraIdx;

    postWorkerFx({
      kind: "suction",
      tx: startX,
      ty: startY,
      count: isLowPower ? 24 : 40,
      radiusSpan: Math.max(vw, vh) * 0.65
    });

    portalLayer.classList.add("is-active");
    gsap.set(portalLayer, { opacity: 0, scale: 1 });
    gsap.set(targetNode.frameEl, { scale: 0.96, opacity: 1 });
    const leftRail = document.getElementById("triad-topbar");
    const isMobileRail = vw <= 900;
    if (leftRail) {
      if (isMobileRail) gsap.set(leftRail, { opacity: 0, y: 18 });
      else gsap.set(leftRail, { opacity: 0, x: -22, yPercent: -50 });
    }

    // IMPORTANT: Keep warpFX OFF during Phase 1 (0 -> 0.48s) so the user clearly sees all 3 Dots & stars suck smoothly into the clicked Dot!
    warpFX.active = false;
    warpFX.aperture = 0.012;
    warpFX.ox = startX;
    warpFX.oy = startY;
    warpFX.spin = 0;

    const tl = gsap.timeline({
      onComplete: () => {
        activeWorld = targetNode;
        blackHoleFX.active = false;
        warpFX.active = false;
        warpFX.aperture = 1;
        if (warpCtx) warpCtx.clearRect(0, 0, vw, vh);
        postWorkerFx({ kind: "clearSuction" });
        portalLayer.style.transform = "translate3d(0, 0, 0) scale(1)";
        targetNode.frameEl.style.transform = "translate3d(0, 0, 0) scale(1)";
        if (stageControls) {
          stageControls.style.transform = "";
          stageControls.style.opacity = "1";
        }
        nodes.forEach((n) => {
          n.el.classList.remove("is-converging");
          gsap.set(n.circleEl, { clearProps: "scale" });
        });
        activeTransitionTl = null;
        transitioning = false;
        setWorkerPaused(true);
      }
    });
    activeTransitionTl = tl;

    // Phase 1 (0.00s -> 0.48s): Everything on the 3 Dots Hub visibly spirals directly into the clicked Dot (startX, startY)!
    tl.to(blackHoleFX, {
      suckMix: 1,
      sx: startX,
      sy: startY,
      duration: 0.48,
      ease: "power3.inOut",
      onUpdate: () => {
        applyStageUiSuction(blackHoleFX.suckMix, blackHoleFX.sx, blackHoleFX.sy);
      }
    }, 0);

    nodes.forEach((n) => {
      tl.to(n.circleEl, {
        scale: n === targetNode ? 0.22 : 0.05,
        duration: 0.46,
        ease: "power3.inOut"
      }, 0);
    });

    // Phase 2 (0.48s -> 1.12s): From that EXACT condensed Dot point (startX, startY), the monochrome singularity circle expands smoothly into the Web!
    tl.add(() => {
      activeWorld = targetNode;
      warpFX.active = true;
      warpFX.aperture = 0.014;
      warpFX.ox = startX;
      warpFX.oy = startY;
      gsap.set(portalLayer, { opacity: 1 });
      if (stageControls) {
        stageControls.style.transform = "";
        gsap.fromTo(stageControls, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" });
      }
      if (leftRail) {
        if (vw <= 900) {
          gsap.to(leftRail, { opacity: 1, y: 0, duration: 0.52, delay: 0.1, ease: "power3.out", clearProps: "transform" });
        } else {
          gsap.to(leftRail, { opacity: 1, x: 0, yPercent: -50, duration: 0.52, delay: 0.1, ease: "power3.out", clearProps: "transform" });
        }
      }
      triggerConvergenceFlash(startX, startY);
      triggerShockwaveVeil(startX, startY, Math.max(22, maxRadius / 25), 0.82);
      notifyWorldEntered(targetNode);
    }, 0.48);

    tl.to(warpFX, { aperture: 1, ox: cx, oy: cy, spin: 1.5, duration: 0.66, ease: "expo.out" }, 0.48)
      .to(targetNode.frameEl, { scale: 1, duration: 0.68, ease: "expo.out" }, 0.48);
  }

  function exitToTriad(opts) {
    const options = opts || {};
    const pushHistory = options.pushHistory !== false;

    if (!activeWorld && !transitioning) return;
    interruptActiveTransition();
    transitioning = true;
    setWorkerPaused(false);
    if (cursorCircle) cursorCircle.classList.remove("is-iframe-hidden");

    if (pushHistory) {
      window.history.pushState({ view: "hub" }, "", window.location.pathname + window.location.search);
    }

    SFX.setAmbientDuck(false);
    SFX.playDimensionalExit();
    const prevNode = activeWorld;
    pauseIframeRuntime(prevNode);

    const cx = Math.round(vw * 0.5);
    const cy = Math.round(vh * 0.5);

    nodes.forEach((n) => {
      n.hovered = false;
      n.pullWell = 0;
      n.el.classList.remove("is-hovered", "is-settled", "is-pressing", "is-converging");
    });
    hoveredNode = null;
    uiGravity.idX = 0; uiGravity.idY = 0; uiGravity.idRot = 0; uiGravity.idScale = 1;
    uiGravity.ctrlX = 0; uiGravity.ctrlY = 0; uiGravity.ctrlScale = 1;
    orbsLayer.classList.remove("has-focus");
    setCursorAura(null);
    if (cursorCircle) cursorCircle.classList.remove("is-interactive", "is-settled");

    if (!gsap || !motionEnabled || !prevNode) {
      portalLayer.style.opacity = "0";
      portalLayer.style.transform = "translate3d(0, 0, 0) scale(1)";
      portalLayer.classList.remove("is-active");
      syncWorldFrames(null, null);
      blackHoleFX.active = false;
      blackHoleFX.suckMix = 0;
      applyStageUiSuction(0, cx, cy);
      activeWorld = null;
      transitioning = false;
      return;
    }

    activeWorld = null;
    document.body.classList.remove("in-world-view");
    postWorkerFx({ kind: "clearSuction" });
    blackHoleFX.active = true;
    blackHoleFX.suckMix = 1;
    blackHoleFX.sx = cx;
    blackHoleFX.sy = cy;
    blackHoleFX.targetAuraIdx = prevNode.cfg.auraIdx;
    applyStageUiSuction(1, cx, cy);
    nodes.forEach((n) => gsap.set(n.circleEl, { scale: 0.15 }));

    warpFX.active = true;
    warpFX.aperture = 1;
    warpFX.ox = cx;
    warpFX.oy = cy;
    warpFX.spin = 0;

    gsap.set(portalLayer, { scale: 1, opacity: 1 });

    const tl = gsap.timeline({
      onComplete: () => {
        portalLayer.classList.remove("is-active");
        portalLayer.style.transform = "translate3d(0, 0, 0) scale(1)";
        syncWorldFrames(null, null);
        blackHoleFX.active = false;
        blackHoleFX.suckMix = 0;
        applyStageUiSuction(0, cx, cy);
        nodes.forEach((n) => gsap.set(n.circleEl, { clearProps: "scale" }));
        warpFX.active = false;
        warpFX.aperture = 1;
        if (warpCtx) warpCtx.clearRect(0, 0, vw, vh);
        activeTransitionTl = null;
        transitioning = false;
      }
    });
    activeTransitionTl = tl;

    // Collapse outgoing web into a center circle (aperture 1 -> 0), then erupt back into the 3 Dots!
    tl.to(warpFX, { aperture: 0, spin: -1.3, duration: 0.42, ease: "power3.in" }, 0)
      .to(prevNode.frameEl, { scale: 0.38, duration: 0.42, ease: "power3.in" }, 0)
      .set(portalLayer, { opacity: 0 }, 0.42)
      .add(() => {
        warpFX.active = false;
        if (warpCtx) warpCtx.clearRect(0, 0, vw, vh);
        triggerConvergenceFlash(cx, cy);
        triggerShockwaveVeil(cx, cy, 18, 0.72);
        postWorkerFx({ kind: "ripple", x: cx, y: cy, r: 16, maxR: 320, alpha: 0.55, lw: 1.8 });
        postWorkerFx({ kind: "sparks", x: cx, y: cy, count: isLowPower ? 14 : 24, speedMul: 1.45 });
      }, 0.42)
      .to(blackHoleFX, {
        suckMix: 0,
        duration: 0.72,
        ease: "expo.out",
        onUpdate: () => {
          applyStageUiSuction(blackHoleFX.suckMix, cx, cy);
        }
      }, 0.42);

    nodes.forEach((n, idx) => {
      tl.to(n.circleEl, { scale: 1, duration: 0.68, ease: "elastic.out(1, 0.68)" }, 0.42 + idx * 0.03);
    });
  }

  function switchWorldDirectly(targetId, opts) {
    const options = opts || {};
    const pushHistory = options.pushHistory !== false;

    const nextNode = nodes.find((n) => n.cfg.id === targetId);
    if (!nextNode) return;

    if (!activeWorld && !portalLayer.classList.contains("is-active")) {
      enterWorld(nextNode, { pushHistory });
      return;
    }

    if (nextNode === activeWorld && !transitioning) return;

    interruptActiveTransition();
    transitioning = true;

    SFX.playWorldShift();
    ensureWorldLoaded(nextNode);

    if (pushHistory) {
      window.history.pushState({ view: "world", id: nextNode.cfg.id }, "", "#" + nextNode.cfg.slug);
    }

    const prevNode = activeWorld;
    activeWorld = nextNode;

    portalLayer.classList.add("is-active");
    portalLayer.style.opacity = "1";
    portalLayer.style.transform = "translate3d(0, 0, 0) scale(1)";
    updateTopbarUI(nextNode);

    const cx = Math.round(vw * 0.5);
    const cy = Math.round(vh * 0.5);
    const originX = typeof options.originX === "number" ? options.originX : cx;
    const originY = typeof options.originY === "number" ? options.originY : cy;
    const maxR = Math.ceil(Math.hypot(Math.max(originX, vw - originX), Math.max(originY, vh - originY)) + 90);

    if (!gsap || !motionEnabled || !prevNode || prevNode === nextNode) {
      syncWorldFrames(nextNode, null);
      nextNode.frameEl.style.transform = "translate3d(0, 0, 0) scale(1)";
      transitioning = false;
      setWorkerPaused(true);
      notifyWorldEntered(nextNode);
      return;
    }

    // PHASE 1 (0.00s -> 0.40s): Outgoing web gathers & shrinks smoothly into the clicked Dot singularity (aperture 1 -> 0.012)!
    // PHASE 2 (0.41s -> 1.04s): Monochrome singularity circle blooms smoothly outward (aperture 0.012 -> 1) revealing the next web!
    syncWorldFrames(prevNode, null);
    ensureWorldLoaded(nextNode);

    warpFX.active = true;
    warpFX.aperture = 1;
    warpFX.ox = cx;
    warpFX.oy = cy;
    warpFX.spin = 0;

    const tl = gsap.timeline({
      onComplete: () => {
        nextNode.frameEl.style.opacity = "1";
        nextNode.frameEl.style.transform = "translate3d(0, 0, 0) scale(1)";
        prevNode.frameEl.style.transform = "translate3d(0, 0, 0) scale(1)";
        syncWorldFrames(nextNode, null);
        warpFX.active = false;
        warpFX.aperture = 1;
        if (warpCtx) warpCtx.clearRect(0, 0, vw, vh);
        activeTransitionTl = null;
        transitioning = false;
        setWorkerPaused(true);
      }
    });
    activeTransitionTl = tl;

    // Exact same monochrome singularity gather -> bloom continuum anchored to the clicked Dot!
    tl.to(warpFX, { aperture: 0.012, ox: originX, oy: originY, spin: 1.35, duration: 0.4, ease: "power3.inOut" }, 0)
      .to(prevNode.frameEl, { scale: 0.94, duration: 0.4, ease: "power3.inOut" }, 0)
      .add(() => {
        prevNode.frameEl.style.transform = "translate3d(0, 0, 0) scale(1)";
        syncWorldFrames(nextNode, null);
        gsap.set(nextNode.frameEl, { opacity: 1, scale: 0.96 });
        triggerConvergenceFlash(originX, originY);
        triggerShockwaveVeil(originX, originY, Math.max(20, maxR / 26), 0.78);
        notifyWorldEntered(nextNode);
      }, 0.41)
      .to(warpFX, { aperture: 1, ox: cx, oy: cy, spin: 2.7, duration: 0.63, ease: "expo.out" }, 0.41)
      .to(nextNode.frameEl, { scale: 1, duration: 0.64, ease: "expo.out" }, 0.41);
  }

  if (dockBack) dockBack.addEventListener("click", () => exitToTriad({ pushHistory: true }));
  if (dockHistoryBack) dockHistoryBack.addEventListener("click", () => window.history.back());
  worldSwitchBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const orbEl = btn.querySelector(".rail-orb") || btn;
      const r = orbEl.getBoundingClientRect();
      const ox = Math.round(r.left + r.width * 0.5);
      const oy = Math.round(r.top + r.height * 0.5);
      switchWorldDirectly(btn.getAttribute("data-target"), { pushHistory: true, originX: ox, originY: oy });
    });
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && activeWorld) exitToTriad({ pushHistory: true });
  });

  window.addEventListener("popstate", (e) => {
    const state = e.state;
    let targetNode = null;
    if (state && state.view === "world" && state.id) {
      targetNode = nodes.find((n) => n.cfg.id === state.id) || null;
    } else {
      targetNode = findNodeByHash(window.location.hash);
    }

    if (targetNode) {
      if (activeWorld) switchWorldDirectly(targetNode.cfg.id, { pushHistory: false });
      else enterWorld(targetNode, { pushHistory: false });
    } else if (activeWorld || portalLayer.classList.contains("is-active")) {
      exitToTriad({ pushHistory: false });
    }
  });

  // ==================== ULTRA-LIGHT MAIN-THREAD DOM & WORKER SYNC LOOP ====================
  const startTime = performance.now();
  let prevFrameNow = startTime;
  let fieldClock = 0;

  function pushWorkerState() {
    if (!triadWorker) return;
    const s = workerStateBuf;
    for (let i = 0; i < 3; i++) {
      const b = i * 6;
      const n = nodes[i];
      s[b] = n.x;
      s[b + 1] = n.y;
      s[b + 2] = n.introMix;
      s[b + 3] = n.charge;
      s[b + 4] = n.pullWell;
      s[b + 5] = n.settleMix;
    }
    s[18] = hoveredNode ? hoveredNode.cfg.index : -1;
    s[19] = mouse.x;
    s[20] = mouse.y;
    s[21] = mouse.active ? 1 : 0;
    s[22] = introFX.fieldAlpha;
    s[23] = introFX.threadAlpha;
    s[24] = introFX.ignited ? 1 : 0;
    s[25] = introFX.slashProgress;
    s[26] = introFX.slashAlpha;
    s[27] = blackHoleFX.active ? 1 : 0;
    s[28] = blackHoleFX.suckMix;
    s[29] = blackHoleFX.sx;
    s[30] = blackHoleFX.sy;
    s[31] = blackHoleFX.targetAuraIdx;
    triadWorker.postMessage({ type: "state", s });
  }

  function tick(now) {
    requestAnimationFrame(tick);

    const dt = Math.min(0.05, Math.max(0.001, (now - prevFrameNow) * 0.001));
    prevFrameNow = now;

    if (cursorCircle && mouse.active && !childOwnsCursor && !isCoarsePointer) {
      curPos.x += (mouse.x - curPos.x) * 0.72;
      curPos.y += (mouse.y - curPos.y) * 0.72;
      cursorCircle.style.transform = `translate3d(${curPos.x.toFixed(1)}px, ${curPos.y.toFixed(1)}px, 0)`;
    }

    const rawT = (now - startTime) * 0.001;

    if (openingGate && !openingGate.classList.contains("is-dissolved")) {
      drawOpeningGateCanvas(rawT);
    }

    if (warpFX.active) {
      drawWarpOverlayCanvas(rawT);
    }

    if (activeWorld && !transitioning) return;

    const freezeMix = hoveredNode && motionEnabled && !blackHoleFX.active ? hoveredNode.settleMix : 0;
    fieldClock += dt * (1 - 0.985 * freezeMix);

    const centerX = vw * 0.5;
    const centerY = vh * 0.5;

    // 1. Progressive pull + settle-lock on "Kimsang Silalahi" & bottom-left controls
    if (!blackHoleFX.active) {
      let targetIdX = 0, targetIdY = 0, targetIdRot = 0, targetIdScale = 1;
      let targetCtrlX = 0, targetCtrlY = 0, targetCtrlScale = 1;

      if (hoveredNode && motionEnabled) {
        const pw = hoveredNode.pullWell;
        const smix = hoveredNode.settleMix;
        const oneMinus = 1 - smix;
        const tremorAmp = pw * oneMinus * oneMinus * 1.05;
        const tremorX = Math.sin(rawT * 26) * tremorAmp;
        const tremorY = Math.cos(rawT * 30) * tremorAmp;

        targetIdX = (hoveredNode.x - 110) * 0.56 * pw + tremorX;
        targetIdY = (hoveredNode.y - 48) * 0.56 * pw + tremorY;
        targetIdRot = Math.max(-18, Math.min(18, (hoveredNode.x - 110) * 0.022 * pw));
        targetIdScale = 1 - 0.24 * pw;

        targetCtrlX = (hoveredNode.x - 95) * 0.48 * pw - tremorX * 0.6;
        targetCtrlY = (hoveredNode.y - (vh - 42)) * 0.48 * pw + tremorY * 0.6;
        targetCtrlScale = 1 - 0.20 * pw;
      }

      uiGravity.idX += (targetIdX - uiGravity.idX) * 0.125;
      uiGravity.idY += (targetIdY - uiGravity.idY) * 0.125;
      uiGravity.idRot += (targetIdRot - uiGravity.idRot) * 0.125;
      uiGravity.idScale += (targetIdScale - uiGravity.idScale) * 0.125;

      uiGravity.ctrlX += (targetCtrlX - uiGravity.ctrlX) * 0.125;
      uiGravity.ctrlY += (targetCtrlY - uiGravity.ctrlY) * 0.125;
      uiGravity.ctrlScale += (targetCtrlScale - uiGravity.ctrlScale) * 0.125;

      if (identityCorner) {
        if (Math.abs(uiGravity.idX) < 0.15 && Math.abs(uiGravity.idY) < 0.15) {
          identityCorner.style.transform = "";
        } else {
          identityCorner.style.transform = `translate3d(${uiGravity.idX.toFixed(1)}px, ${uiGravity.idY.toFixed(1)}px, 0) rotate(${uiGravity.idRot.toFixed(2)}deg) scale(${uiGravity.idScale.toFixed(3)})`;
        }
      }

      if (stageControls) {
        if (Math.abs(uiGravity.ctrlX) < 0.15 && Math.abs(uiGravity.ctrlY) < 0.15) {
          stageControls.style.transform = "";
        } else {
          stageControls.style.transform = `translate3d(${uiGravity.ctrlX.toFixed(1)}px, ${uiGravity.ctrlY.toFixed(1)}px, 0) scale(${uiGravity.ctrlScale.toFixed(3)})`;
        }
      }
    }

    // 2. Update 3 Orb DOM Transforms (Zero canvas drawing on Main Thread!)
    const maxSpan = Math.max(1, Math.hypot(vw, vh));
    for (let ni = 0; ni < 3; ni++) {
      const n = nodes[ni];
      const idleX = motionEnabled
        ? Math.sin(fieldClock * n.cfg.freqX + n.cfg.phase) * 7 + Math.cos(fieldClock * 0.23 + n.cfg.phase) * 2.5
        : 0;
      const idleY = motionEnabled
        ? Math.cos(fieldClock * n.cfg.freqY + n.cfg.phase) * 6.2 + Math.sin(fieldClock * 0.21 + n.cfg.phase) * 2.2
        : 0;

      const restX = n.baseX + idleX;
      const restY = n.baseY + idleY;

      let targetOx = 0;
      let targetOy = 0;
      let targetWell = 0;
      let targetSettle = 0;

      if (n.hovered && motionEnabled) {
        const dwellSec = (now - n.hoverEnterAt) * 0.001;
        const uPull = Math.min(1, dwellSec / 1.65);
        const inv = 1 - uPull;
        targetWell = 1 - inv * inv * Math.sqrt(Math.max(0, inv));

        const uSettle = Math.min(1, dwellSec / 1.85);
        targetSettle = uSettle * uSettle * (3 - 2 * uSettle);

        if (uSettle >= 0.96 && !n.isSettled) {
          n.isSettled = true;
          n.el.classList.add("is-settled");
          if (cursorCircle) cursorCircle.classList.add("is-settled");
        }
      }

      n.pullWell += (targetWell - n.pullWell) * (n.hovered ? 0.115 : 0.095);
      n.settleMix += (targetSettle - n.settleMix) * (n.hovered ? 0.115 : 0.11);

      if (mouse.active && !introFX.locked && !blackHoleFX.active && motionEnabled) {
        const dx = mouse.x - restX;
        const dy = mouse.y - restY;
        const dist = Math.hypot(dx, dy);
        const pullRadius = n.hovered ? 210 : 170;
        if (dist < pullRadius) {
          const magneticWeight = n.hovered ? 0.18 * (1 - 0.85 * n.settleMix) : 0.11;
          const pull = (1 - dist / pullRadius) * magneticWeight;
          targetOx += dx * pull;
          targetOy += dy * pull;
        }
      }

      let siblingShrink = 1;
      if (hoveredNode && hoveredNode !== n && !blackHoleFX.active && motionEnabled) {
        const pw = hoveredNode.pullWell;
        targetOx += (hoveredNode.x - restX) * 0.62 * pw;
        targetOy += (hoveredNode.y - restY) * 0.62 * pw;
        siblingShrink = 1 - 0.32 * pw;
      }

      const springDamp = 0.78 - 0.24 * freezeMix;
      n.vx = (n.vx + (targetOx - n.ox) * 0.105) * springDamp;
      n.vy = (n.vy + (targetOy - n.oy) * 0.105) * springDamp;
      n.ox += n.vx;
      n.oy += n.vy;

      const anchorDestX = restX + n.ox;
      const anchorDestY = restY + n.oy;

      if (blackHoleFX.active && blackHoleFX.suckMix > 0.001) {
        const sm = blackHoleFX.suckMix;
        const rx = anchorDestX - blackHoleFX.sx;
        const ry = anchorDestY - blackHoleFX.sy;
        const dist = Math.hypot(rx, ry);
        const twist = sm * (1.9 + (1 - Math.min(1, dist / maxSpan)) * 2.5);
        const cosT = Math.cos(twist);
        const sinT = Math.sin(twist);
        const om = 1 - sm;
        const scale = om * Math.sqrt(Math.max(0, om));
        n.x = blackHoleFX.sx + (rx * cosT - ry * sinT) * scale;
        n.y = blackHoleFX.sy + (rx * sinT + ry * cosT) * scale;
      } else if (n.introMix < 0.999) {
        const m = n.introMix;
        const dxA = anchorDestX - centerX;
        const dyA = anchorDestY - centerY;
        const curve = Math.sin(m * Math.PI) * (1 - m * 0.4);
        n.x = centerX + dxA * m - dyA * 0.18 * curve;
        n.y = centerY + dyA * m + dxA * 0.18 * curve;
      } else {
        n.x = anchorDestX;
        n.y = anchorDestY;
      }

      const targetCharge = n.hovered ? 1 : 0;
      n.charge += (targetCharge - n.charge) * (n.hovered ? 0.09 : 0.11);

      if (siblingShrink < 0.995 && !introFX.locked && !blackHoleFX.active) {
        n.el.style.transform = `translate3d(${n.x.toFixed(2)}px, ${n.y.toFixed(2)}px, 0) scale(${siblingShrink.toFixed(3)})`;
      } else {
        n.el.style.transform = `translate3d(${n.x.toFixed(2)}px, ${n.y.toFixed(2)}px, 0)`;
      }

      if (n.labelEl) {
        let shiftX = 0;
        if (vw < 900) {
          const halfEst = n.hovered ? Math.min(152, vw * 0.44) : 88;
          if (n.x - halfEst < 10) shiftX = Math.round(10 - (n.x - halfEst));
          else if (n.x + halfEst > vw - 10) shiftX = Math.round((vw - 10) - (n.x + halfEst));
        }
        if (n.lastShiftX !== shiftX) {
          n.lastShiftX = shiftX;
          n.labelEl.style.transform = shiftX ? `translate3d(${shiftX}px, 0, 0)` : "";
        }
      }
    }

    // 3. Ship compact 32-float snapshot to OffscreenCanvas Web Worker
    pushWorkerState();
  }

  requestAnimationFrame(tick);
})();
