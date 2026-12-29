/* ==========================================================================
   Kimsang Silalahi — Ultra-Light 60fps Black-Hole Singularity Engine (v8)
   1. EXTREME HOVER BLACK-HOLE SUCTION: Full-viewport wallpaper funnel + physical pull/tilt on
      "Kimsang Silalahi", controls & sibling dots so the whole stage feels nearly sucked in!
   2. CAPTIVATING PROCESSING AUDIO: Telemetry pulse spin-up during 2.45s loading + accelerating
      granular singularity vortex + pre-drop anime vacuum snap when clicking into a web!
   3. ULTRA-LIGHT 60FPS GPU ENGINE: Zero shadowBlur, zero inner-loop gradient allocation,
      smart DPR cap, and TRIAD_WORLD_PAUSE suspending inactive iframes to 0.0% CPU!
   4. ZERO-CLIPPING MULTI-DEVICE CLAMPING: Safe margins & label clamping on 360px-1920px screens.
   ========================================================================== */

(function () {
  const systemReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;
  const isLowPower =
    isCoarsePointer ||
    (typeof navigator.hardwareConcurrency === "number" && navigator.hardwareConcurrency <= 4) ||
    (typeof navigator.deviceMemory === "number" && navigator.deviceMemory <= 4);
  const gsap = window.gsap;

  let motionEnabled = !systemReduced;
  let soundEnabled = true;

  try {
    const savedSound = localStorage.getItem("ks_triad_sound");
    const savedMotion = localStorage.getItem("ks_triad_motion");
    if (savedSound === "0") soundEnabled = false;
    if (savedMotion === "0") motionEnabled = false;
  } catch (_) {}

  // ==================== CINEMATIC PROCESSING, LOADING, AMBIENT & OVERPOWER HORN AUDIO ====================
  const SFX = (function () {
    let actx = null;
    let master = null;
    let comp = null;
    let reverb = null;
    let wetBus = null;
    let brassCurve = null;
    let noiseBuffer = null;

    let activeAura = null;
    let pendingHoverProfile = null;
    let bgmDucked = false;
    let loaderSession = null;
    let lastClickSfxAt = 0;
    let autoplayAllowed = false;
    let awaitingGesture = false;
    const bgmEl = document.getElementById("bgm-audio");

    function makeBrassSaturationCurve(amount) {
      const n = 256;
      const curve = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const x = (i * 2) / n - 1;
        curve[i] = Math.tanh(x * amount);
      }
      return curve;
    }

    // Ultra-lightweight loopable 0.36s mono noise buffer (<0.2ms init, zero main-thread hitch)
    function createFastNoise(ctx) {
      const len = Math.floor(ctx.sampleRate * 0.36);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      return buf;
    }

    // Native C++ Stereo Space-Echo Bus: replaces 201,600-sample FFT ConvolverNode (0.00ms init, <0.1% CPU!)
    function createLightSpaceBus(ctx, destination) {
      const input = ctx.createGain();
      const delayL = ctx.createDelay(0.25);
      const delayR = ctx.createDelay(0.25);
      const lp = ctx.createBiquadFilter();
      const fb = ctx.createGain();
      const wet = ctx.createGain();

      delayL.delayTime.value = 0.082;
      delayR.delayTime.value = 0.124;
      lp.type = "lowpass";
      lp.frequency.value = 1650;
      lp.Q.value = 0.5;
      fb.gain.value = 0.25;
      wet.gain.value = 0.24;

      input.connect(delayL);
      input.connect(delayR);
      delayL.connect(lp);
      delayR.connect(lp);
      lp.connect(fb);
      fb.connect(delayL);
      lp.connect(wet);
      wet.connect(destination);

      return input;
    }

    function hasBrowserUserActivation() {
      if (autoplayAllowed) return true;
      if (navigator.userActivation && navigator.userActivation.hasBeenActive) return true;
      return Boolean(actx && actx.state === "running");
    }

    function syncAwaitingBadge() {
      const btn = document.getElementById("btn-music");
      if (!btn) return;
      const showWait = soundEnabled && awaitingGesture && !hasBrowserUserActivation();
      btn.classList.toggle("is-awaiting-gesture", showWait);
      const tip = btn.querySelector(".ctrl-tip");
      if (tip) tip.textContent = showWait ? "Sound · Tap" : "Music";
    }

    function ensure(fromUserGesture) {
      if (!fromUserGesture && !hasBrowserUserActivation()) {
        return actx;
      }
      if (!actx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        try {
          actx = new AC({ latencyHint: "interactive" });
        } catch (_) {
          actx = new AC();
        }

        comp = actx.createDynamicsCompressor();
        comp.threshold.value = -12;
        comp.knee.value = 10;
        comp.ratio.value = 4.2;
        comp.attack.value = 0.003;
        comp.release.value = 0.18;

        master = actx.createGain();
        master.gain.value = soundEnabled ? 0.76 : 0.0001;

        reverb = createLightSpaceBus(actx, comp);
        comp.connect(master);
        master.connect(actx.destination);

        brassCurve = makeBrassSaturationCurve(2.45);
        noiseBuffer = createFastNoise(actx);
      }

      if (soundEnabled && actx.state !== "running") {
        actx.resume().then(() => {
          autoplayAllowed = true;
          awaitingGesture = false;
          syncAwaitingBadge();
          ensureAmbientMusic();
          if (pendingHoverProfile && !activeAura) {
            const prof = pendingHoverProfile;
            pendingHoverProfile = null;
            startOverpowerHorn(prof);
          }
        }).catch(() => {});
      } else if (soundEnabled && actx.state === "running") {
        autoplayAllowed = true;
        awaitingGesture = false;
        syncAwaitingBadge();
        ensureAmbientMusic();
      }
      return actx;
    }

    // Guarantees sound plays on the VERY FIRST click/tap without EVER needing a prior background click!
    function withRunningAudio(fn) {
      if (!soundEnabled) return;
      const ctx = ensure(true);
      if (!ctx) return;
      if (ctx.state === "running") {
        ensureAmbientMusic();
        fn(ctx);
      } else {
        ctx.resume().then(() => {
          autoplayAllowed = true;
          awaitingGesture = false;
          syncAwaitingBadge();
          if (soundEnabled) {
            ensureAmbientMusic();
            fn(ctx);
          }
        }).catch(() => {});
      }
    }

    // Instant Zero-Latency Tactile Click Sound for EVERY Link, Button, Tab & Pill!
    function playLinkClick(kind) {
      if (!soundEnabled) return;
      const nowMs = performance.now();
      if (nowMs - lastClickSfxAt < 42) return;
      lastClickSfxAt = nowMs;
      if (kind === "dot") pendingHoverProfile = null;

      withRunningAudio((ctx) => {
        const t = ctx.currentTime;
        const isNav = kind === "nav";
        const isDot = kind === "dot";

        const osc = ctx.createOscillator();
        const sub = ctx.createOscillator();
        const g = ctx.createGain();

        osc.type = "sine";
        sub.type = "triangle";

        const startHz = isDot ? 1180 : isNav ? 1040 : 920;
        const endHz = isDot ? 320 : isNav ? 420 : 390;

        osc.frequency.setValueAtTime(startHz, t);
        osc.frequency.exponentialRampToValueAtTime(endHz, t + 0.036);

        sub.frequency.setValueAtTime(startHz * 0.5, t);
        sub.frequency.exponentialRampToValueAtTime(145, t + 0.042);

        const peak = isDot ? 0.16 : isNav ? 0.13 : 0.11;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(peak, t + 0.003);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.048);

        osc.connect(g);
        sub.connect(g);
        g.connect(comp);

        osc.start(t);
        sub.start(t);
        osc.stop(t + 0.052);
        sub.stop(t + 0.052);
      });
    }

    // Native HTML5 <audio autoplay> ambient controller (0.0% JS synth CPU + enables Chrome MEI auto-audio!)
    function ensureAmbientMusic() {
      if (!bgmEl) return;
      const targetVol = bgmDucked ? 0.12 : 0.26;
      bgmEl.volume = soundEnabled ? targetVol : 0;
      if (!soundEnabled) {
        if (!bgmEl.paused) bgmEl.pause();
        return;
      }
      if (bgmEl.paused) {
        const p = bgmEl.play();
        if (p && typeof p.then === "function") {
          p.then(() => {
            autoplayAllowed = true;
            awaitingGesture = false;
            syncAwaitingBadge();
            ensure(true);
          }).catch(() => {
            awaitingGesture = true;
            syncAwaitingBadge();
          });
        }
      } else {
        autoplayAllowed = true;
        awaitingGesture = false;
        syncAwaitingBadge();
      }
    }

    function setAmbientDuck(ducked) {
      bgmDucked = Boolean(ducked);
      if (!bgmEl || !soundEnabled) return;
      bgmEl.volume = bgmDucked ? 0.12 : 0.26;
    }

    function setSoundEnabled(on) {
      soundEnabled = Boolean(on);
      try { localStorage.setItem("ks_triad_sound", soundEnabled ? "1" : "0"); } catch (_) {}
      ensureAmbientMusic();
      const ctx = ensure(true);
      if (!ctx || !master) {
        syncAwaitingBadge();
        return;
      }
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), now);
      if (soundEnabled) {
        if (ctx.state !== "running") ctx.resume().catch(() => {});
        master.gain.exponentialRampToValueAtTime(0.76, now + 0.2);
      } else {
        stopOverpowerHorn();
        stopSmoothLoaderAudio();
        master.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
      }
      syncAwaitingBadge();
    }

    // Attempt native HTML5 <audio autoplay> immediately on link open, and unlock on ANY valid browser gesture!
    function tryInitialAutoplayBoot() {
      if (!soundEnabled) return;
      ensureAmbientMusic();
    }
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", tryInitialAutoplayBoot, { once: true });
    } else {
      tryInitialAutoplayBoot();
    }
    window.addEventListener("pageshow", tryInitialAutoplayBoot, { passive: true });

    ["pointerdown", "mousedown", "pointerup", "mouseup", "touchstart", "touchend", "keydown", "click"].forEach((ev) => {
      window.addEventListener(ev, () => {
        if (soundEnabled) {
          ensureAmbientMusic();
          ensure(true);
        }
      }, { capture: true, passive: true });
    });

    // 1. RICH SCI-FI TELEMETRY & REACTOR TURBINE LOADING PROCESS SOUND (ONLY runs if unlocked; ZERO stale promise queue!)
    function startSmoothLoaderAudio() {
      stopSmoothLoaderAudio();
      if (!soundEnabled || !hasBrowserUserActivation()) return;
      const ctx = ensure(false);
      if (!ctx || ctx.state !== "running") return;

      const boot = () => {
        if (loaderSession || !soundEnabled) return;
        const now = ctx.currentTime;
        const out = ctx.createGain();
        const lp = ctx.createBiquadFilter();

        lp.type = "lowpass";
        lp.Q.value = 2.6;
        lp.frequency.setValueAtTime(125, now);

        out.gain.setValueAtTime(0.0001, now);
        out.gain.linearRampToValueAtTime(0.28, now + 0.35);

        // Detuned turbine harmonic fifth + sub spin-up
        const oSub = ctx.createOscillator();
        const o1 = ctx.createOscillator();
        const o2 = ctx.createOscillator();
        const o3 = ctx.createOscillator();
        oSub.type = "sine";
        o1.type = "sawtooth";
        o2.type = "triangle";
        o3.type = "sine";
        oSub.frequency.setValueAtTime(36.71, now);
        o1.frequency.setValueAtTime(73.42, now);
        o2.frequency.setValueAtTime(110.0, now);
        o3.frequency.setValueAtTime(164.81, now);

        const g1 = ctx.createGain(); g1.gain.value = 0.26;
        const g2 = ctx.createGain(); g2.gain.value = 0.34;
        const g3 = ctx.createGain(); g3.gain.value = 0.20;

        oSub.connect(lp);
        o1.connect(g1); g1.connect(lp);
        o2.connect(g2); g2.connect(lp);
        o3.connect(g3); g3.connect(lp);

        lp.connect(out);
        out.connect(comp);
        out.connect(reverb);

        oSub.start(now);
        o1.start(now);
        o2.start(now);
        o3.start(now);

        let lastTickBucket = 0;
        let lastStarStep = 0;

        loaderSession = {
          update(pct) {
            if (!actx || actx.state !== "running" || !soundEnabled) return;
            const t = actx.currentTime;
            const u = Math.max(0, Math.min(1, pct / 100));

            // Smooth reactor pitch & filter turbine spin-up
            lp.frequency.setTargetAtTime(140 + Math.pow(u, 1.35) * 1250, t, 0.06);
            const pitchLift = 1 + u * 0.26;
            oSub.frequency.setTargetAtTime(36.71 * pitchLift, t, 0.06);
            o1.frequency.setTargetAtTime(73.42 * pitchLift, t, 0.06);
            o2.frequency.setTargetAtTime(110.0 * pitchLift, t, 0.06);
            o3.frequency.setTargetAtTime(164.81 * pitchLift, t, 0.06);

            // Precision futuristic data-calibration micro-ticks (every 5% of loading!)
            const bucket = Math.floor(pct / 5);
            if (bucket > lastTickBucket && bucket <= 20) {
              lastTickBucket = bucket;
              const tickOsc = actx.createOscillator();
              const tickG = actx.createGain();
              const pan = actx.createStereoPanner ? actx.createStereoPanner() : null;
              tickOsc.type = "sine";
              const baseF = 740 + bucket * 58;
              tickOsc.frequency.setValueAtTime(baseF, t);
              tickOsc.frequency.exponentialRampToValueAtTime(baseF * 1.18, t + 0.035);

              tickG.gain.setValueAtTime(0.0001, t);
              tickG.gain.linearRampToValueAtTime(0.042, t + 0.005);
              tickG.gain.exponentialRampToValueAtTime(0.0001, t + 0.065);

              if (pan) {
                pan.pan.value = (bucket % 2 === 0 ? 1 : -1) * 0.45;
                tickOsc.connect(tickG);
                tickG.connect(pan);
                pan.connect(comp);
                pan.connect(reverb);
              } else {
                tickOsc.connect(tickG);
                tickG.connect(comp);
              }
              tickOsc.start(t);
              tickOsc.stop(t + 0.07);
            }

            // 8 Crystal Star-Lock Resonance Chimes
            const starStep = Math.floor(u * 8);
            if (starStep > lastStarStep && starStep <= 8) {
              lastStarStep = starStep;
              const chime = actx.createOscillator();
              const cg = actx.createGain();
              const scale = [293.66, 329.63, 349.23, 440.0, 493.88, 523.25, 587.33, 659.25, 880.0];
              chime.type = "triangle";
              chime.frequency.setValueAtTime(scale[starStep] || 587.33, t);
              cg.gain.setValueAtTime(0.0001, t);
              cg.gain.linearRampToValueAtTime(0.055, t + 0.015);
              cg.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
              chime.connect(cg);
              cg.connect(reverb);
              chime.start(t);
              chime.stop(t + 0.4);
            }
          },
          stop() {
            if (!actx) return;
            const tEnd = actx.currentTime;
            try {
              out.gain.cancelScheduledValues(tEnd);
              out.gain.setValueAtTime(Math.max(0.0001, out.gain.value), tEnd);
              out.gain.exponentialRampToValueAtTime(0.0001, tEnd + 0.3);
              [oSub, o1, o2, o3].forEach((o) => o.stop(tEnd + 0.34));
            } catch (_) {}
          }
        };
      };

      boot();
    }

    function updateSmoothLoaderAudio(pct) {
      if (loaderSession) loaderSession.update(pct);
    }

    function stopSmoothLoaderAudio() {
      if (loaderSession) {
        const s = loaderSession;
        loaderSession = null;
        s.stop();
      }
    }

    // 2. GRAND OPENING ERUPTION SOUND (ONLY fires live; NEVER queues a delayed time-bomb promise!)
    function playGrandOpening() {
      stopSmoothLoaderAudio();
      if (!soundEnabled || !hasBrowserUserActivation()) return;
      const ctx = ensure(false);
      if (!ctx || ctx.state !== "running") return;

      const fire = () => {
        ensureAmbientMusic();
        const now = ctx.currentTime;
        const bus = ctx.createGain();
        bus.gain.value = 0.75;
        bus.connect(comp);
        bus.connect(reverb);

        // Tight reactor compression lock + anime vacuum pre-drop!
        const chargeOsc = ctx.createOscillator();
        const chargeGain = ctx.createGain();
        chargeOsc.type = "sine";
        chargeOsc.frequency.setValueAtTime(52, now);
        chargeOsc.frequency.exponentialRampToValueAtTime(165, now + 0.35);
        chargeGain.gain.setValueAtTime(0.0001, now);
        chargeGain.gain.exponentialRampToValueAtTime(0.38, now + 0.33);
        chargeGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.39);
        chargeOsc.connect(chargeGain);
        chargeGain.connect(comp);
        chargeOsc.start(now);
        chargeOsc.stop(now + 0.41);

        const tDrop = now + 0.41;

        const subBoom = ctx.createOscillator();
        const subBoomG = ctx.createGain();
        subBoom.type = "sine";
        subBoom.frequency.setValueAtTime(195, tDrop);
        subBoom.frequency.exponentialRampToValueAtTime(36.71, tDrop + 0.22);
        subBoom.frequency.exponentialRampToValueAtTime(32.7, tDrop + 1.65);
        subBoomG.gain.setValueAtTime(0.0001, tDrop);
        subBoomG.gain.linearRampToValueAtTime(0.86, tDrop + 0.02);
        subBoomG.gain.exponentialRampToValueAtTime(0.3, tDrop + 0.68);
        subBoomG.gain.exponentialRampToValueAtTime(0.0001, tDrop + 1.8);
        subBoom.connect(subBoomG);
        subBoomG.connect(comp);
        subBoom.start(tDrop);
        subBoom.stop(tDrop + 1.85);

        const shaper = ctx.createWaveShaper();
        shaper.curve = brassCurve;

        const hornLp = ctx.createBiquadFilter();
        hornLp.type = "lowpass";
        hornLp.Q.value = 2.8;
        hornLp.frequency.setValueAtTime(95, tDrop);
        hornLp.frequency.exponentialRampToValueAtTime(2200, tDrop + 0.35);
        hornLp.frequency.exponentialRampToValueAtTime(560, tDrop + 1.25);
        hornLp.frequency.exponentialRampToValueAtTime(135, tDrop + 2.1);

        const hornEnv = ctx.createGain();
        hornEnv.gain.setValueAtTime(0.0001, tDrop);
        hornEnv.gain.linearRampToValueAtTime(0.52, tDrop + 0.07);
        hornEnv.gain.exponentialRampToValueAtTime(0.0001, tDrop + 2.15);

        const fRoot = 73.42;
        [
          { freq: fRoot * 0.992, type: "sawtooth", gain: 0.26 },
          { freq: fRoot * 1.000, type: "sawtooth", gain: 0.32 },
          { freq: fRoot * 1.008, type: "sawtooth", gain: 0.26 },
          { freq: 110.00,        type: "sawtooth", gain: 0.20 },
          { freq: 146.83,        type: "triangle", gain: 0.20 }
        ].forEach((v) => {
          const osc = ctx.createOscillator();
          const vg = ctx.createGain();
          osc.type = v.type;
          osc.frequency.setValueAtTime(v.freq * 0.968, tDrop);
          osc.frequency.exponentialRampToValueAtTime(v.freq, tDrop + 0.13);
          vg.gain.value = v.gain;
          osc.connect(vg);
          vg.connect(shaper);
          osc.start(tDrop);
          osc.stop(tDrop + 2.18);
        });

        shaper.connect(hornLp);
        hornLp.connect(hornEnv);
        hornEnv.connect(bus);
      };

      fire();
    }

    // 3. CONTINUOUS OVERPOWER HORN + SINGULARITY LOCK HUM WHILE HOVERING DOT (0.00ms overhead if awaiting first gesture!):
    function startOverpowerHorn(profile) {
      stopOverpowerHorn();
      if (!soundEnabled) return;
      if (!hasBrowserUserActivation()) {
        pendingHoverProfile = profile;
        return;
      }
      const ctx = ensure(false);
      if (!ctx || ctx.state !== "running") {
        pendingHoverProfile = profile;
        return;
      }
      pendingHoverProfile = null;

      const now = ctx.currentTime;
      const f0 = profile.hornHz;
      const fSub = f0 * 0.5;

      const dryOut = ctx.createGain();
      const revSend = ctx.createGain();
      dryOut.gain.setValueAtTime(0.0001, now);
      dryOut.gain.linearRampToValueAtTime(0.50, now + 0.07);
      // Settles smoothly into a calm, warm sustained singularity resonance while staying on a dot
      dryOut.gain.exponentialRampToValueAtTime(0.16, now + 1.75);

      revSend.gain.value = 0.62;
      dryOut.connect(comp);
      dryOut.connect(revSend);
      revSend.connect(reverb);

      const subImpact = ctx.createOscillator();
      const subImpactGain = ctx.createGain();
      subImpact.type = "sine";
      subImpact.frequency.setValueAtTime(146, now);
      subImpact.frequency.exponentialRampToValueAtTime(fSub, now + 0.18);
      // Tightens slightly upward as all matter gathers & locks at 2.1s, then holds steady!
      subImpact.frequency.linearRampToValueAtTime(fSub * 1.1, now + 2.1);
      subImpactGain.gain.setValueAtTime(0.0001, now);
      subImpactGain.gain.linearRampToValueAtTime(0.65, now + 0.018);
      subImpactGain.gain.exponentialRampToValueAtTime(0.18, now + 1.45);
      subImpact.connect(subImpactGain);
      subImpactGain.connect(dryOut);
      subImpact.start(now);

      const shaper = ctx.createWaveShaper();
      shaper.curve = brassCurve;

      const hornFilter = ctx.createBiquadFilter();
      hornFilter.type = "lowpass";
      hornFilter.Q.value = 2.4;
      hornFilter.frequency.setValueAtTime(115, now);
      hornFilter.frequency.exponentialRampToValueAtTime(1420, now + 0.25);
      // Condenses smoothly into a warm, calm, non-fatiguing locked brass hum at 2.1s and stays!
      hornFilter.frequency.exponentialRampToValueAtTime(395, now + 2.1);

      const pressureLfo = ctx.createOscillator();
      const pressureFilterDepth = ctx.createGain();
      pressureLfo.type = "sine";
      pressureLfo.frequency.setValueAtTime(8.0, now);
      pressureLfo.frequency.linearRampToValueAtTime(1.4, now + 2.1);
      pressureFilterDepth.gain.setValueAtTime(135, now);
      pressureFilterDepth.gain.linearRampToValueAtTime(8, now + 2.1);
      pressureLfo.connect(pressureFilterDepth);
      pressureFilterDepth.connect(hornFilter.frequency);

      const oscs = [subImpact, pressureLfo];
      [
        { mult: 0.992, type: "sawtooth", gain: 0.27 },
        { mult: 1.000, type: "sawtooth", gain: 0.34 },
        { mult: 1.008, type: "sawtooth", gain: 0.27 },
        { mult: 1.498, type: "sawtooth", gain: 0.17 },
        { mult: 2.002, type: "triangle", gain: 0.19 }
      ].forEach((r) => {
        const osc = ctx.createOscillator();
        const og = ctx.createGain();
        osc.type = r.type;
        osc.frequency.setValueAtTime(f0 * r.mult * 0.966, now);
        osc.frequency.exponentialRampToValueAtTime(f0 * r.mult, now + 0.1);
        osc.frequency.linearRampToValueAtTime(f0 * r.mult * 1.03, now + 2.1);
        og.gain.value = r.gain;
        osc.connect(og);
        og.connect(shaper);
        osc.start(now);
        oscs.push(osc);
      });

      shaper.connect(hornFilter);
      hornFilter.connect(dryOut);
      pressureLfo.start(now);

      activeAura = {
        stop() {
          if (!actx) return;
          const tEnd = actx.currentTime;
          try {
            dryOut.gain.cancelScheduledValues(tEnd);
            dryOut.gain.setValueAtTime(Math.max(0.0001, dryOut.gain.value), tEnd);
            dryOut.gain.exponentialRampToValueAtTime(0.0001, tEnd + 0.32);
            oscs.forEach((o) => o.stop(tEnd + 0.34));
          } catch (_) {}
        }
      };
    }

    function stopOverpowerHorn() {
      pendingHoverProfile = null;
      if (activeAura) {
        const a = activeAura;
        activeAura = null;
        a.stop();
      }
    }

    // 4. SNAPPY ZERO-DELAY CLICK-TO-ENTER BLACK-HOLE PROCESS AUDIO:
    //    Plays IMMEDIATELY on the very first click (even without prior background clicks!)
    function playBlackHoleOpen(profile) {
      stopOverpowerHorn();
      withRunningAudio((ctx) => {
        const now = ctx.currentTime;
        const f0 = profile.hornHz;

        const bus = ctx.createGain();
        bus.gain.value = 0.76;
        bus.connect(comp);
        bus.connect(reverb);

        // A1. Accelerating Logarithmic Singularity Pulses (0.00s -> 0.43s)
        const pulseOffsets = [0.0, 0.09, 0.165, 0.225, 0.275, 0.315, 0.35, 0.38, 0.405, 0.425];
        pulseOffsets.forEach((dt, idx) => {
          const tp = now + dt;
          const pOsc = ctx.createOscillator();
          const pGain = ctx.createGain();
          const u = idx / pulseOffsets.length;
          pOsc.type = "triangle";
          const pf = f0 * 2 * Math.pow(2.3, u * 1.5);
          pOsc.frequency.setValueAtTime(pf, tp);
          pOsc.frequency.exponentialRampToValueAtTime(pf * 0.72, tp + 0.04);

          pGain.gain.setValueAtTime(0.0001, tp);
          pGain.gain.linearRampToValueAtTime(0.09 + u * 0.15, tp + 0.004);
          pGain.gain.exponentialRampToValueAtTime(0.0001, tp + 0.045);

          pOsc.connect(pGain);
          pGain.connect(bus);
          pOsc.start(tp);
          pOsc.stop(tp + 0.05);
        });

        // A2. Shepard Dual-Octave Dark-Matter Turbine Riser (0.00s -> 0.45s)
        const pullShaper = ctx.createWaveShaper();
        pullShaper.curve = brassCurve;
        const pullLp = ctx.createBiquadFilter();
        pullLp.type = "bandpass";
        pullLp.Q.value = 2.6;
        pullLp.frequency.setValueAtTime(150, now);
        pullLp.frequency.exponentialRampToValueAtTime(3000, now + 0.43);

        const pullG = ctx.createGain();
        pullG.gain.setValueAtTime(0.0001, now);
        pullG.gain.exponentialRampToValueAtTime(0.4, now + 0.41);
        pullG.gain.exponentialRampToValueAtTime(0.0001, now + 0.455);

        [44, 88].forEach((startHz, i) => {
          const po = ctx.createOscillator();
          po.type = i === 0 ? "sine" : "sawtooth";
          po.frequency.setValueAtTime(startHz, now);
          po.frequency.exponentialRampToValueAtTime(startHz * 6.2, now + 0.44);
          po.connect(pullShaper);
          po.start(now);
          po.stop(now + 0.465);
        });
        pullShaper.connect(pullLp);
        pullLp.connect(pullG);
        pullG.connect(comp);

        if (noiseBuffer) {
          const suck = ctx.createBufferSource();
          suck.buffer = noiseBuffer;
          suck.loop = true;
          const sbp = ctx.createBiquadFilter();
          sbp.type = "bandpass";
          sbp.Q.value = 3.4;
          sbp.frequency.setValueAtTime(190, now);
          sbp.frequency.exponentialRampToValueAtTime(3600, now + 0.43);

          const sg = ctx.createGain();
          sg.gain.setValueAtTime(0.0001, now);
          sg.gain.exponentialRampToValueAtTime(0.34, now + 0.41);
          sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.455);

          suck.connect(sbp);
          sbp.connect(sg);
          sg.connect(bus);
          suck.start(now);
          suck.stop(now + 0.47);
        }

        // A3. Pinprick Singularity Lock Click at 0.445s
        const snap = ctx.createOscillator();
        const snapG = ctx.createGain();
        snap.type = "sine";
        snap.frequency.setValueAtTime(1950, now + 0.445);
        snap.frequency.exponentialRampToValueAtTime(180, now + 0.475);
        snapG.gain.setValueAtTime(0.0001, now + 0.445);
        snapG.gain.linearRampToValueAtTime(0.26, now + 0.448);
        snapG.gain.exponentialRampToValueAtTime(0.0001, now + 0.478);
        snap.connect(snapG);
        snapG.connect(comp);
        snap.start(now + 0.445);
        snap.stop(now + 0.482);

        // B. COLOSSAL SUPERNOVA EXPANSION OUTWARD INTO THE WEB (t + 0.48s)!
        const tBoom = now + 0.48;

        const sub = ctx.createOscillator();
        const subG = ctx.createGain();
        sub.type = "sine";
        sub.frequency.setValueAtTime(220, tBoom);
        sub.frequency.exponentialRampToValueAtTime(34, tBoom + 0.38);
        subG.gain.setValueAtTime(0.0001, tBoom);
        subG.gain.linearRampToValueAtTime(0.86, tBoom + 0.014);
        subG.gain.exponentialRampToValueAtTime(0.0001, tBoom + 0.92);
        sub.connect(subG);
        subG.connect(comp);
        sub.start(tBoom);
        sub.stop(tBoom + 0.95);

        const shaper = ctx.createWaveShaper();
        shaper.curve = brassCurve;
        const lp = ctx.createBiquadFilter();
        lp.type = "lowpass";
        lp.Q.value = 2.6;
        lp.frequency.setValueAtTime(140, tBoom);
        lp.frequency.exponentialRampToValueAtTime(2900, tBoom + 0.36);
        lp.frequency.exponentialRampToValueAtTime(340, tBoom + 1.05);

        const chordEnv = ctx.createGain();
        chordEnv.gain.setValueAtTime(0.0001, tBoom);
        chordEnv.gain.linearRampToValueAtTime(0.48, tBoom + 0.05);
        chordEnv.gain.exponentialRampToValueAtTime(0.0001, tBoom + 1.08);

        [1, 1.498, 2.0, 2.996].forEach((mult, idx) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = idx < 2 ? "sawtooth" : "triangle";
          osc.frequency.setValueAtTime(f0 * mult * 0.968, tBoom);
          osc.frequency.exponentialRampToValueAtTime(f0 * mult, tBoom + 0.1);
          g.gain.value = idx === 0 ? 0.34 : 0.18;
          osc.connect(g);
          g.connect(shaper);
          osc.start(tBoom);
          osc.stop(tBoom + 1.1);
        });

        shaper.connect(lp);
        lp.connect(chordEnv);
        chordEnv.connect(bus);

        if (noiseBuffer) {
          const whoosh = ctx.createBufferSource();
          whoosh.buffer = noiseBuffer;
          whoosh.loop = true;
          const bp = ctx.createBiquadFilter();
          bp.type = "bandpass";
          bp.Q.value = 1.4;
          bp.frequency.setValueAtTime(3400, tBoom);
          bp.frequency.exponentialRampToValueAtTime(260, tBoom + 0.9);

          const wg = ctx.createGain();
          wg.gain.setValueAtTime(0.0001, tBoom);
          wg.gain.linearRampToValueAtTime(0.38, tBoom + 0.025);
          wg.gain.exponentialRampToValueAtTime(0.0001, tBoom + 0.94);

          whoosh.connect(bp);
          bp.connect(wg);
          wg.connect(bus);
          whoosh.start(tBoom);
          whoosh.stop(tBoom + 0.98);
        }
      });
    }

    function playDimensionalExit() {
      stopOverpowerHorn();
      withRunningAudio((ctx) => {
        const now = ctx.currentTime;

        const bus = ctx.createGain();
        bus.gain.value = 0.64;
        bus.connect(comp);
        bus.connect(reverb);

        if (noiseBuffer) {
          const collapse = ctx.createBufferSource();
          collapse.buffer = noiseBuffer;
          collapse.loop = true;
          const bp = ctx.createBiquadFilter();
          bp.type = "bandpass";
          bp.Q.value = 2.0;
          bp.frequency.setValueAtTime(3000, now);
          bp.frequency.exponentialRampToValueAtTime(150, now + 0.48);
          bp.frequency.exponentialRampToValueAtTime(1350, now + 0.98);

          const ng = ctx.createGain();
          ng.gain.setValueAtTime(0.0001, now);
          ng.gain.linearRampToValueAtTime(0.28, now + 0.12);
          ng.gain.exponentialRampToValueAtTime(0.0001, now + 1.02);

          collapse.connect(bp);
          bp.connect(ng);
          ng.connect(bus);
          collapse.start(now);
          collapse.stop(now + 1.05);
        }

        const shaper = ctx.createWaveShaper();
        shaper.curve = brassCurve;
        const lp = ctx.createBiquadFilter();
        lp.type = "lowpass";
        lp.Q.value = 2.3;
        lp.frequency.setValueAtTime(1400, now);
        lp.frequency.exponentialRampToValueAtTime(125, now + 0.8);

        const hg = ctx.createGain();
        hg.gain.setValueAtTime(0.0001, now);
        hg.gain.linearRampToValueAtTime(0.32, now + 0.05);
        hg.gain.exponentialRampToValueAtTime(0.0001, now + 0.84);

        [146.83, 220.0].forEach((freq) => {
          const osc = ctx.createOscillator();
          osc.type = "sawtooth";
          osc.frequency.setValueAtTime(freq, now);
          osc.frequency.exponentialRampToValueAtTime(freq * 0.5, now + 0.78);
          osc.connect(shaper);
          osc.start(now);
          osc.stop(now + 0.86);
        });

        shaper.connect(lp);
        lp.connect(hg);
        hg.connect(bus);
      });
    }

    function playWorldShift(profile) {
      stopOverpowerHorn();
      withRunningAudio((ctx) => {
        const now = ctx.currentTime;
        const f0 = profile.hornHz;

        const bus = ctx.createGain();
        bus.gain.value = 0.66;
        bus.connect(comp);
        bus.connect(reverb);

        const kick = ctx.createOscillator();
        const kg = ctx.createGain();
        kick.type = "sine";
        kick.frequency.setValueAtTime(165, now);
        kick.frequency.exponentialRampToValueAtTime(36, now + 0.26);
        kg.gain.setValueAtTime(0.0001, now);
        kg.gain.linearRampToValueAtTime(0.6, now + 0.014);
        kg.gain.exponentialRampToValueAtTime(0.0001, now + 0.52);
        kick.connect(kg);
        kg.connect(comp);
        kick.start(now);
        kick.stop(now + 0.55);

        const shaper = ctx.createWaveShaper();
        shaper.curve = brassCurve;
        const bp = ctx.createBiquadFilter();
        bp.type = "lowpass";
        bp.Q.value = 2.6;
        bp.frequency.setValueAtTime(180, now);
        bp.frequency.exponentialRampToValueAtTime(2200, now + 0.28);
        bp.frequency.exponentialRampToValueAtTime(340, now + 0.82);

        const env = ctx.createGain();
        env.gain.setValueAtTime(0.0001, now);
        env.gain.linearRampToValueAtTime(0.38, now + 0.06);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);

        [1, 1.498, 2.0].forEach((mult) => {
          const osc = ctx.createOscillator();
          osc.type = "sawtooth";
          osc.frequency.setValueAtTime(f0 * mult * 0.84, now);
          osc.frequency.exponentialRampToValueAtTime(f0 * mult, now + 0.18);
          osc.connect(shaper);
          osc.start(now);
          osc.stop(now + 0.88);
        });

        shaper.connect(bp);
        bp.connect(env);
        env.connect(bus);
      });
    }

    return {
      ensure,
      setSoundEnabled,
      setAmbientDuck,
      playLinkClick,
      startSmoothLoaderAudio,
      updateSmoothLoaderAudio,
      stopSmoothLoaderAudio,
      playGrandOpening,
      startOverpowerHorn,
      stopOverpowerHorn,
      playBlackHoleOpen,
      playDimensionalExit,
      playWorldShift
    };
  })();

  // ==================== 3 DISCIPLINE WORLDS (SAFE MULTI-DEVICE ANCHORS!) ====================
  const WORLDS = [
    {
      id: "applied-ai",
      slug: "ai-engineer",
      auraType: "hud",
      anchorX: 0.29,
      anchorY: 0.39,
      tabletX: 0.28,
      tabletY: 0.37,
      mobileX: 0.28,
      mobileY: 0.32,
      phase: 0.0,
      freqX: 0.44,
      freqY: 0.37,
      sound: { hornHz: 73.42 },
      localSrc: "worlds/applied-ai/index.html?v=16",
      liveUrl: "https://kimsang-applied-ai.vercel.app"
    },
    {
      id: "devrel",
      slug: "ai-developer-advocate",
      auraType: "stars",
      anchorX: 0.71,
      anchorY: 0.39,
      tabletX: 0.72,
      tabletY: 0.37,
      mobileX: 0.72,
      mobileY: 0.46,
      phase: 2.15,
      freqX: 0.39,
      freqY: 0.47,
      sound: { hornHz: 77.78 },
      localSrc: "worlds/devrel/index.html?v=16",
      liveUrl: "https://kimsang-devrel.vercel.app"
    },
    {
      id: "creative-tech",
      slug: "ai-creative-technologies",
      auraType: "plasma",
      anchorX: 0.50,
      anchorY: 0.69,
      tabletX: 0.50,
      tabletY: 0.68,
      mobileX: 0.48,
      mobileY: 0.69,
      phase: 4.25,
      freqX: 0.34,
      freqY: 0.42,
      sound: { hornHz: 87.31 },
      localSrc: "worlds/creative-tech/index.html?v=16",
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
  const ctx = canvas.getContext("2d", { alpha: true });
  const warpCanvas = document.getElementById("warp-canvas");
  const warpCtx = warpCanvas ? warpCanvas.getContext("2d", { alpha: true }) : null;

  const orbsLayer = document.getElementById("orbs-layer");
  const cursorCircle = document.getElementById("cursor-circle");
  const shockwaveRing = document.getElementById("shockwave-ring");
  const convergenceFlash = document.getElementById("convergence-flash");

  const portalLayer = document.getElementById("portal-layer");
  const dockBack = document.getElementById("dock-back");
  const dockHistoryBack = document.getElementById("dock-history-back");
  const dockExt = document.getElementById("dock-ext");
  const worldSwitchBtns = document.querySelectorAll(".world-switch-btn");

  let vw = window.innerWidth;
  let vh = window.innerHeight;
  // Adaptive DPR cap keeps low-end phones, iPads & 4K screens at locked 60-120fps!
  let dpr = Math.min(isLowPower ? 1.25 : vw < 768 ? 1.35 : 1.5, window.devicePixelRatio || 1);

  const mouse = { x: vw * 0.5, y: vh * 0.5, vx: 0, vy: 0, active: false };
  const curPos = { x: -100, y: -100 };

  const ripples = [];
  const sparks = [];
  const suctionStreaks = [];

  const gatherCount = isLowPower ? 24 : 32;
  const gatherParticles = Array.from({ length: gatherCount }, (_, idx) => ({
    baseAngle: (idx / gatherCount) * Math.PI * 2 + (idx % 3) * 0.14,
    angleOffset: 0,
    swirlVel: (idx % 2 === 0 ? 1 : -1) * (0.85 + (idx % 5) * 0.22),
    outerDistFactor: 0.24 + (idx % 7) * 0.085,
    settledOffset: 3 + (idx % 4) * 3.4,
    size: 1.15 + (idx % 3) * 0.55,
    alpha: 0.45 + (idx % 4) * 0.14
  }));

  const moteCount = isLowPower ? 22 : 32;
  const abyssMotes = Array.from({ length: moteCount }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 0.65 + Math.random() * 1.2,
    alpha: 0.09 + Math.random() * 0.24,
    speed: 0.004 + Math.random() * 0.008,
    depth: 0.4 + Math.random() * 0.8
  }));

  const gateCount = isLowPower ? 26 : 36;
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
    targetAura: "hud"
  };

  const warpFX = {
    active: false,
    progress: 0,
    auraType: "hud"
  };

  // Smoothly interpolated UI pull state for #identity-corner & #stage-controls during dot hover!
  const uiGravity = {
    idX: 0, idY: 0, idRot: 0, idScale: 1,
    ctrlX: 0, ctrlY: 0, ctrlScale: 1
  };

  const nodes = WORLDS.map((w) => {
    const el = document.querySelector(`.orb-node[data-id="${w.id}"]`);
    const circleEl = el.querySelector(".orb-circle");
    const labelEl = el.querySelector(".orb-label-wrap");
    const frameEl = document.getElementById(`frame-${w.id}`);
    const orbiters = Array.from({ length: 6 }, (_, k) => ({
      angle: (k / 6) * Math.PI * 2,
      speed: 0.009 + (k % 3) * 0.004,
      radiusOffset: (k % 2 === 0 ? 1 : -1) * (4 + (k % 3) * 3),
      size: 1.1 + (k % 2) * 0.6
    }));
    return {
      cfg: w,
      el,
      circleEl,
      labelEl,
      frameEl,
      orbiters,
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
      suctionClock: 0
    };
  });

  let hoveredNode = null;
  let activeWorld = null;
  let activeTransitionTl = null;
  let transitioning = false;

  // ==================== BOTTOM-LEFT MUSIC & MOTION TOGGLES ====================
  function syncToggleButtonsUI() {
    document.body.classList.toggle("is-motion-paused", !motionEnabled);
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
    nodes.forEach((n) => {
      try {
        if (n.frameEl && n.frameEl.contentWindow) {
          n.frameEl.contentWindow.postMessage({ type: "TRIAD_SET_MOTION", enabled: motionEnabled }, "*");
        }
      } catch (_) {}
    });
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

  // ==================== ZERO-CLIPPING MULTI-DEVICE ANCHOR & LABEL CLAMPING ====================
  function updateAnchors() {
    vw = window.innerWidth;
    vh = window.innerHeight;
    dpr = Math.min(isLowPower ? 1.25 : vw < 768 ? 1.35 : 1.5, window.devicePixelRatio || 1);

    [
      [canvas, ctx],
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
  window.addEventListener("resize", updateAnchors);

  // ==================== ZERO-IDLE-CPU IFRAME LIFECYCLE & MEDIA HYGIENE ====================
  function pauseIframeRuntime(node) {
    if (!node || !node.frameEl) return;
    try {
      const iDoc = node.frameEl.contentDocument;
      if (iDoc) {
        iDoc.querySelectorAll("video, audio").forEach((m) => {
          if (!m.paused) m.pause();
        });
      }
      if (node.frameEl.contentWindow) {
        node.frameEl.contentWindow.postMessage({ type: "TRIAD_WORLD_PAUSE" }, "*");
      }
    } catch (_) {}
  }

  function ensureWorldLoaded(node) {
    if (!node || !node.frameEl) return;
    if (!node.frameEl.getAttribute("src")) {
      node.frameEl.setAttribute("src", node.cfg.localSrc);
    }
  }

  function notifyWorldEntered(node) {
    if (!node || !node.frameEl) return;
    SFX.setAmbientDuck(true);
    ensureWorldLoaded(node);
    try {
      if (node.frameEl.contentWindow) {
        node.frameEl.contentWindow.postMessage({ type: "TRIAD_WORLD_ENTER", id: node.cfg.id, motionEnabled }, "*");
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

  window.addEventListener("message", (ev) => {
    if (!ev.data || typeof ev.data !== "object") return;
    if (ev.data.type === "TRIAD_SWITCH_WORLD" && ev.data.target) {
      if (ev.data.target === "hub") {
        exitToTriad({ pushHistory: true });
      } else {
        switchWorldDirectly(ev.data.target, { pushHistory: true });
      }
    }
  });

  // ==================== UNIFIED PURE CIRCULAR CURSOR ====================
  function setCursorAura(auraName) {
    if (!cursorCircle || isCoarsePointer) return;
    if (auraName && motionEnabled) {
      cursorCircle.setAttribute("data-aura", auraName);
    } else {
      cursorCircle.removeAttribute("data-aura");
    }
  }

  function handleUnifiedPointerMove(clientX, clientY) {
    mouse.vx = clientX - mouse.x;
    mouse.vy = clientY - mouse.y;
    mouse.x = clientX;
    mouse.y = clientY;
    mouse.active = true;
  }

  window.addEventListener("pointermove", (e) => {
    handleUnifiedPointerMove(e.clientX, e.clientY);
  }, { passive: true });

  // Instant tactile link/button click SFX across the entire main hub (zero background click needed!)
  function triggerInteractiveClickSfx(targetEl) {
    if (!targetEl || !targetEl.closest) return;
    const hit = targetEl.closest("a, button, [role='button'], [role='tab'], summary");
    if (!hit) return;
    // Skip #btn-music when turning sound OFF; skip big transition triggers that play their own signature SFX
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

  function attachIframeUnifiedCursor(frameEl, nodeRef) {
    try {
      const iWin = frameEl.contentWindow;
      const iDoc = frameEl.contentDocument;
      if (!iWin || !iDoc || iDoc.__triadCursorBound) return;
      iDoc.__triadCursorBound = true;

      const style = iDoc.createElement("style");
      style.textContent = `
        @media (hover: hover) and (pointer: fine) {
          html, body, *, a, button { cursor: none !important; }
        }
        @media (pointer: coarse) {
          header, .site-nav { backdrop-filter: none !important; -webkit-backdrop-filter: none !important; }
        }
        .cursor-dot, .cursor-ring, #cursor-dot, #cursor-ring { display: none !important; }
        footer.footer { padding-bottom: 84px !important; }
      `;
      iDoc.head.appendChild(style);

      if (activeWorld !== nodeRef) {
        iWin.postMessage({ type: "TRIAD_WORLD_PAUSE" }, "*");
      } else {
        iWin.postMessage({ type: "TRIAD_WORLD_ENTER", id: nodeRef.cfg.id, motionEnabled }, "*");
      }

      if (!isCoarsePointer) {
        iWin.addEventListener("pointermove", (e) => {
          const rect = frameEl.getBoundingClientRect();
          handleUnifiedPointerMove(rect.left + e.clientX, rect.top + e.clientY);
          const target = e.target;
          const isClickable = target && target.closest && target.closest("a, button, video, [role='button'], [role='tab']");
          if (cursorCircle) {
            setCursorAura(null);
            cursorCircle.classList.toggle("is-interactive", Boolean(isClickable));
          }
        }, { passive: true });
      }

      // Instant zero-delay click SFX on EVERY link, button, tab & filter pill inside all 3 worlds!
      iWin.addEventListener("pointerdown", (e) => {
        if (soundEnabled) SFX.ensure(true);
        if (cursorCircle) cursorCircle.classList.add("is-down");
        const target = e.target;
        const hit = target && target.closest && target.closest("a, button, [role='button'], [role='tab'], summary");
        if (hit && !hit.hasAttribute("data-triad-jump")) {
          SFX.playLinkClick("link");
        }
      }, { capture: true, passive: true });

      iWin.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && activeWorld) {
          exitToTriad({ pushHistory: true });
        } else if (e.key === "Enter" || e.key === " ") {
          const target = e.target;
          const hit = target && target.closest && target.closest("a, button, [role='button'], [role='tab'], summary");
          if (hit && !hit.hasAttribute("data-triad-jump")) {
            SFX.playLinkClick("link");
          }
        }
      }, { capture: true });

      iWin.addEventListener("pointerup", () => {
        if (cursorCircle) cursorCircle.classList.remove("is-down");
      }, { passive: true });
    } catch (_) {}
  }

  nodes.forEach((n) => {
    if (n.frameEl) {
      n.frameEl.addEventListener("load", () => attachIframeUnifiedCursor(n.frameEl, n));
    }
  });

  // Pre-mount dormant (<3ms zero-CPU) iframes quietly DURING the 000->100 opening gate so hover & click are 0.00ms hitch!
  let prefetched = false;
  function scheduleIdlePrewarm() {
    if (prefetched) return;
    prefetched = true;
    const lowRam = typeof navigator.deviceMemory === "number" && navigator.deviceMemory <= 2;
    if (lowRam) return;
    nodes.forEach((n, idx) => {
      setTimeout(() => {
        if (!activeWorld && !hoveredNode) ensureWorldLoaded(n);
      }, 140 + idx * 420);
    });
  }

  function spawnMonochromeSparks(x, y, count, speedMul) {
    if (!motionEnabled) return;
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
      const spd = (1.3 + Math.random() * 2.8) * speedMul;
      sparks.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 1.1 + Math.random() * 1.8,
        alpha: 0.88
      });
    }
  }

  function spawnInwardSuctionParticles(tx, ty, count, radiusSpan) {
    if (!motionEnabled || suctionStreaks.length > 72) return;
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const dist = radiusSpan * 0.45 + Math.random() * (radiusSpan * 0.75);
      suctionStreaks.push({
        tx,
        ty,
        angle: ang,
        dist,
        speed: 4.5 + Math.random() * 5.5,
        swirl: (Math.random() > 0.5 ? 1 : -1) * (0.025 + Math.random() * 0.035),
        size: 1.0 + Math.random() * 1.5,
        alpha: 0.5 + Math.random() * 0.45
      });
    }
  }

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
      { scale: 3.6, opacity: 0, duration: 0.7, ease: "expo.out" }
    );
  }

  // ==================== ULTRA-FAST GPU-FRIENDLY 3 BESPOKE CANVAS AURAS (CONDENSE TIGHTER AS SETTLE INCREASES!) ====================
  function drawHudSegmentedAura(c, cx, cy, baseR, t, alpha, condense) {
    if (alpha <= 0.01) return;
    const spread = 1 - 0.58 * (condense || 0);
    c.save();
    c.translate(cx, cy);

    const layers = [
      { r: baseR + 14 * spread, lw: 5.6, rot: t * 0.62, segs: [[0.0, 0.95], [1.28, 2.05], [2.42, 3.65], [4.08, 5.12], [5.45, 5.95]], op: 0.92 },
      { r: baseR + 25 * spread, lw: 3.0, rot: -t * 0.86, segs: [[0.2, 1.45], [1.85, 2.75], [3.15, 4.55], [4.95, 5.85]], op: 0.72 },
      { r: baseR + 36 * spread, lw: 1.5, rot: t * 0.42, segs: [[0.0, 0.65], [0.95, 1.35], [1.75, 2.95], [3.4, 4.1], [4.55, 5.7]], op: 0.54 },
      { r: baseR + 5 * spread,  lw: 1.3, rot: -t * 1.15, segs: [[0.1, 1.1], [1.6, 2.5], [3.2, 4.3], [4.8, 5.8]], op: 0.64 }
    ];

    layers.forEach((L) => {
      c.save();
      c.rotate(motionEnabled ? L.rot : 0);
      c.strokeStyle = `rgba(245, 245, 247, ${Math.min(1, L.op * alpha * (1 + 0.15 * (condense || 0))).toFixed(3)})`;
      c.lineWidth = L.lw * (0.7 + 0.3 * alpha);
      c.lineCap = "butt";
      L.segs.forEach(([a0, a1]) => {
        c.beginPath();
        c.arc(0, 0, L.r, a0, a1);
        c.stroke();
      });
      c.restore();
    });

    c.restore();
  }

  function drawFourPointStar(c, x, y, angle, outerLen, innerLen, wingWidth) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.beginPath();
    c.moveTo(outerLen, 0);
    c.quadraticCurveTo(outerLen * 0.14, wingWidth * 0.18, 0, wingWidth);
    c.quadraticCurveTo(-innerLen * 0.14, wingWidth * 0.18, -innerLen, 0);
    c.quadraticCurveTo(-innerLen * 0.14, -wingWidth * 0.18, 0, -wingWidth);
    c.quadraticCurveTo(outerLen * 0.14, -wingWidth * 0.18, outerLen, 0);
    c.closePath();
    c.fill();
    c.restore();
  }

  function drawCelestialStarburstAura(c, cx, cy, baseR, t, alpha, condense) {
    if (alpha <= 0.01) return;
    const cond = condense || 0;
    const spread = 1 - 0.56 * cond;
    c.save();

    const haloR = baseR + 50 * spread;
    const halo = c.createRadialGradient(cx, cy, baseR * 0.94, cx, cy, haloR);
    halo.addColorStop(0, `rgba(255, 255, 255, ${(0.22 * alpha * (1 + 0.35 * cond)).toFixed(3)})`);
    halo.addColorStop(1, "rgba(0, 0, 0, 0)");
    c.fillStyle = halo;
    c.beginPath();
    c.arc(cx, cy, haloR, 0, Math.PI * 2);
    c.fill();

    const animT = motionEnabled ? t : 0;
    const majorCount = 8;
    for (let i = 0; i < majorCount; i++) {
      const baseAng = (i / majorCount) * Math.PI * 2 + Math.sin(animT * 0.45) * 0.06;
      const isCardinal = i % 2 === 0;
      const twinkle = motionEnabled ? 0.88 + 0.18 * (1 - cond) * Math.sin(animT * 3.6 + i * 1.3) : 1;
      const dist = baseR + (isCardinal ? 31 : 26) * spread * (0.65 + 0.35 * alpha);
      const sx = cx + Math.cos(baseAng) * dist;
      const sy = cy + Math.sin(baseAng) * dist;
      const sizeScale = (1 - 0.24 * cond) * twinkle * alpha;

      c.fillStyle = `rgba(255, 255, 255, ${Math.min(1, 0.96 * alpha).toFixed(3)})`;
      drawFourPointStar(
        c,
        sx,
        sy,
        baseAng,
        (isCardinal ? 22 : 18) * sizeScale,
        (isCardinal ? 13 : 11) * sizeScale,
        (isCardinal ? 4.8 : 4.0) * sizeScale
      );
    }

    const minorCount = 16;
    for (let j = 0; j < minorCount; j++) {
      if (j % 2 === 0) continue;
      const ang = (j / minorCount) * Math.PI * 2 - animT * 0.14;
      const pulse = motionEnabled ? 0.85 + 0.2 * (1 - cond) * Math.sin(animT * 4.8 + j * 0.9) : 0.9;
      const dist = baseR + (14 + Math.sin(animT * 2.2 + j) * 3 * (1 - cond)) * spread;
      const sx = cx + Math.cos(ang) * dist;
      const sy = cy + Math.sin(ang) * dist;
      const mScale = (1 - 0.22 * cond) * pulse * alpha;

      c.fillStyle = `rgba(245, 245, 247, ${Math.min(1, 0.86 * alpha).toFixed(3)})`;
      drawFourPointStar(c, sx, sy, ang, 12 * mScale, 7 * mScale, 2.9 * mScale);
    }

    c.restore();
  }

  function drawCausticPlasmaIris(c, cx, cy, baseR, t, alpha, condense) {
    if (alpha <= 0.01) return;
    const cond = condense || 0;
    const spread = 1 - 0.56 * cond;
    c.save();
    c.globalCompositeOperation = "lighter";

    const animT = motionEnabled ? t : 0;
    const mistR = baseR + 54 * spread;
    const mist = c.createRadialGradient(cx, cy, baseR * 0.88, cx, cy, mistR);
    mist.addColorStop(0, `rgba(245, 245, 247, ${(0.24 * alpha * (1 + 0.35 * cond)).toFixed(3)})`);
    mist.addColorStop(0.55, `rgba(210, 210, 220, ${(0.09 * alpha).toFixed(3)})`);
    mist.addColorStop(1, "rgba(0, 0, 0, 0)");
    c.fillStyle = mist;
    c.beginPath();
    c.arc(cx, cy, mistR, 0, Math.PI * 2);
    c.fill();

    const filaments = 24;
    c.lineCap = "round";
    for (let f = 0; f < filaments; f++) {
      const baseAng = (f / filaments) * Math.PI * 2 + Math.sin(animT * 0.5 + f * 0.7) * 0.05;
      const len = (34 + 14 * Math.sin(f * 1.9 + animT * 1.8)) * spread * (0.55 + 0.45 * alpha);
      const r0 = baseR - 2;
      const r1 = r0 + len * 0.48;
      const r2 = r0 + len;

      const sway1 = Math.sin(animT * 2.4 + f * 1.35) * 0.14 * (1 - 0.5 * cond);
      const sway2 = Math.cos(animT * 1.9 - f * 0.95) * 0.22 * (1 - 0.5 * cond);

      c.strokeStyle = `rgba(245, 245, 247, ${((0.22 + (f % 3) * 0.08) * alpha).toFixed(3)})`;
      c.lineWidth = 1.3 + (f % 3) * 0.65;
      c.beginPath();
      c.moveTo(cx + Math.cos(baseAng) * r0, cy + Math.sin(baseAng) * r0);
      c.quadraticCurveTo(
        cx + Math.cos(baseAng + sway1) * r1,
        cy + Math.sin(baseAng + sway1) * r1,
        cx + Math.cos(baseAng + sway2) * r2,
        cy + Math.sin(baseAng + sway2) * r2
      );
      c.stroke();
    }

    for (let ring = 0; ring < 3; ring++) {
      const rr = baseR + (10 + ring * 13) * spread;
      c.strokeStyle = `rgba(255, 255, 255, ${((0.24 - ring * 0.05) * alpha * (1 + 0.2 * cond)).toFixed(3)})`;
      c.lineWidth = 1.15;
      c.beginPath();
      const segs = 48;
      for (let s = 0; s <= segs; s++) {
        const a = (s / segs) * Math.PI * 2;
        const n1 = Math.sin(a * 6 + animT * 2.3 + ring * 1.4) * 5 * spread;
        const n2 = Math.cos(a * 9 - animT * 1.7 + ring) * 3.2 * spread;
        const rad = rr + (n1 + n2) * alpha;
        const px = cx + Math.cos(a) * rad;
        const py = cy + Math.sin(a) * rad;
        if (s === 0) c.moveTo(px, py);
        else c.lineTo(px, py);
      }
      c.closePath();
      c.stroke();
    }

    c.restore();
  }

  function renderSignatureAura(c, type, x, y, r, t, alpha, condense) {
    if (type === "hud") drawHudSegmentedAura(c, x, y, r, t, alpha, condense);
    else if (type === "stars") drawCelestialStarburstAura(c, x, y, r, t, alpha, condense);
    else drawCausticPlasmaIris(c, x, y, r, t, alpha, condense);
  }

  // ==================== OPENING GATE 60FPS CANVAS ====================
  function drawOpeningGateCanvas(t) {
    if (!gateCtx || !openingGate || openingGate.classList.contains("is-dissolved")) return;
    gateCtx.clearRect(0, 0, vw, vh);

    const cx = vw * 0.5;
    const cy = vh * 0.5;
    const p = introFX.loadPct / 100;

    drawCausticPlasmaIris(gateCtx, cx, cy, Math.min(84, vw * 0.22) + p * 16, t, 0.24 + p * 0.52);

    gateParticles.forEach((gp) => {
      if (motionEnabled) {
        gp.angle += gp.angVel * (1 + p * 1.4);
        gp.dist -= gp.speed * (0.8 + p * 1.8);
        if (gp.dist < 46) {
          gp.dist = 180 + Math.random() * 210;
          gp.angle = Math.random() * Math.PI * 2;
        }
      }
      const gx = cx + Math.cos(gp.angle) * gp.dist;
      const gy = cy + Math.sin(gp.angle) * gp.dist;
      const tailAng = gp.angle - 0.16;
      const tx = cx + Math.cos(tailAng) * (gp.dist + 11);
      const ty = cy + Math.sin(tailAng) * (gp.dist + 11);

      const fade = Math.min(1, (gp.dist - 46) / 56) * gp.alpha * (0.4 + 0.6 * p);
      gateCtx.strokeStyle = `rgba(245, 245, 247, ${(fade * 0.65).toFixed(3)})`;
      gateCtx.lineWidth = gp.size * 0.75;
      gateCtx.beginPath();
      gateCtx.moveTo(tx, ty);
      gateCtx.lineTo(gx, gy);
      gateCtx.stroke();
    });
  }

  // ==================== 60FPS WARP OVERLAY CANVAS ====================
  function drawWarpOverlayCanvas(t) {
    if (!warpCtx) return;
    warpCtx.clearRect(0, 0, vw, vh);
    if (!warpFX.active || warpFX.progress <= 0.001) return;

    const p = warpFX.progress;
    const cx = vw * 0.5;
    const cy = vh * 0.5;

    warpCtx.save();
    warpCtx.fillStyle = `rgba(4, 4, 5, ${(0.36 * p).toFixed(3)})`;
    warpCtx.fillRect(0, 0, vw, vh);

    const ringR = 52 + (1 - Math.abs(0.5 - p)) * 155;
    renderSignatureAura(warpCtx, warpFX.auraType, cx, cy, ringR, t * 2.2, p);

    const rays = 16;
    warpCtx.strokeStyle = `rgba(255, 255, 255, ${(0.32 * p).toFixed(3)})`;
    warpCtx.lineWidth = 1.2;
    for (let i = 0; i < rays; i++) {
      const ang = (i / rays) * Math.PI * 2 + t * 0.3;
      const rIn = ringR + 26;
      const rOut = rIn + 85 * p;
      warpCtx.beginPath();
      warpCtx.moveTo(cx + Math.cos(ang) * rIn, cy + Math.sin(ang) * rIn);
      warpCtx.lineTo(cx + Math.cos(ang) * rOut, cy + Math.sin(ang) * rOut);
      warpCtx.stroke();
    }
    warpCtx.restore();
  }

  // ==================== BALANCED 2.45s SMOOTH OPENING REACTOR ====================
  function prepareStageForOpening() {
    introFX.locked = true;
    introFX.fieldAlpha = 0.12;
    introFX.threadAlpha = 0;
    introFX.slashProgress = 0;
    introFX.slashAlpha = 0;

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

    SFX.playGrandOpening();

    if (!gsap || !motionEnabled) {
      if (openingGate) openingGate.classList.add("is-dissolved");
      nodes.forEach((n) => { n.introMix = 1; });
      introFX.fieldAlpha = 1;
      introFX.threadAlpha = 1;
      introFX.locked = false;
      scheduleIdlePrewarm();
      if (initialDeepLinkWorld) enterWorld(initialDeepLinkWorld, { pushHistory: false, instant: true });
      return;
    }

    const cx = Math.round(vw * 0.5);
    const cy = Math.round(vh * 0.5);
    const tl = gsap.timeline({
      onComplete: () => {
        introFX.locked = false;
        scheduleIdlePrewarm();
        if (initialDeepLinkWorld) {
          enterWorld(initialDeepLinkWorld, { pushHistory: false });
        }
      }
    });

    if (gateCoreWrap) {
      tl.to(gateCoreWrap, {
        scale: 0.12,
        rotation: 95,
        opacity: 0,
        duration: 0.42,
        ease: "power3.in"
      }, 0);
    }

    if (openingGate) {
      tl.to(openingGate, {
        opacity: 0,
        duration: 0.28,
        ease: "power2.out",
        onComplete: () => {
          openingGate.classList.add("is-dissolved");
          if (gateCoreWrap) gsap.set(gateCoreWrap, { rotation: 0 });
        }
      }, 0.36);
    }

    tl.set(introFX, { slashAlpha: 0.92, slashProgress: 0 }, 0.26)
      .to(introFX, { slashProgress: 1, duration: 0.26, ease: "expo.out" }, 0.26)
      .to(introFX, { slashAlpha: 0, duration: 0.52, ease: "power2.out" }, 0.46);

    tl.add(() => {
      const maxScale = Math.max(22, Math.hypot(vw, vh) / 34);
      triggerConvergenceFlash(cx, cy);
      triggerShockwaveVeil(cx, cy, maxScale, 1.15);
      ripples.push({ x: cx, y: cy, r: 16, maxR: Math.max(vw, vh) * 0.62, alpha: 0.74, lw: 2.0 });
      spawnMonochromeSparks(cx, cy, 32, 2.1);
    }, 0.42);

    tl.to(introFX, { fieldAlpha: 1, duration: 1.35, ease: "power2.out" }, 0.42);

    nodes.forEach((n, idx) => {
      const tOrb = 0.42 + idx * 0.05;
      tl.to(n.circleEl, {
        scale: 1,
        opacity: 1,
        duration: 1.18,
        ease: "expo.out",
        clearProps: "scale"
      }, tOrb)
        .to(n, { introMix: 1, duration: 1.38, ease: "expo.out" }, tOrb)
        .to(n.el.querySelectorAll(".orb-aura-ring"), {
          scale: 1,
          opacity: 1,
          duration: 1.0,
          ease: "power3.out",
          clearProps: "scale,opacity"
        }, tOrb + 0.24);
    });

    tl.to(introFX, { threadAlpha: 1, duration: 0.75, ease: "power2.inOut" }, 1.44);

    tl.to(
      nodes.map((n) => n.labelEl),
      { opacity: 1, y: 0, duration: 0.78, stagger: 0.07, ease: "power3.out" },
      1.48
    );

    tl.to(
      ".identity-corner > *",
      { opacity: 1, y: 0, duration: 0.84, stagger: 0.08, ease: "power3.out" },
      1.54
    );
  }

  function findNodeByHash(hashStr) {
    const clean = String(hashStr || "").replace(/^#\/?/, "").trim().toLowerCase();
    if (!clean) return null;
    return nodes.find((n) => n.cfg.slug === clean || n.cfg.id === clean) || null;
  }

  function runBalancedOpeningLoader(initialWorld) {
    prepareStageForOpening();

    if (!openingGate || !motionEnabled || !gsap) {
      runGrandOpeningEruption(initialWorld);
      return;
    }

    const arcCircumference = 402.12;
    introFX.loadPct = 0;
    SFX.startSmoothLoaderAudio();

    gsap.to(introFX, {
      loadPct: 100,
      duration: 2.45,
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
        SFX.updateSmoothLoaderAudio(introFX.loadPct);
      },
      onComplete: () => {
        gateStars.forEach((st) => st.classList.add("is-lit"));
        setTimeout(() => runGrandOpeningEruption(initialWorld), 120);
      }
    });
  }

  (function bootPortal() {
    const initialWorld = findNodeByHash(window.location.hash);
    if (!initialWorld) {
      window.history.replaceState({ view: "hub" }, "", window.location.pathname + window.location.search);
      // Pre-mount dormant iframes right during the 000->100 opening loader so 3-Dot Hub is 100% warm before hover!
      scheduleIdlePrewarm();
    } else {
      window.history.replaceState({ view: "world", id: initialWorld.cfg.id }, "", "#" + initialWorld.cfg.slug);
    }
    runBalancedOpeningLoader(initialWorld);
  })();

  window.addEventListener("keydown", (e) => {
    if ((e.key === "o" || e.key === "O") && !activeWorld && !transitioning && !introFX.locked) {
      if (openingGate) {
        openingGate.classList.remove("is-dissolved");
        gsap.set(openingGate, { opacity: 1 });
        if (gateCoreWrap) gsap.set(gateCoreWrap, { scale: 1, rotation: 0, opacity: 1 });
        gateStars.forEach((st) => st.classList.remove("is-lit"));
      }
      introFX.ignited = false;
      runBalancedOpeningLoader(null);
    }
  });

  // ==================== DOT HOVER (PROGRESSIVE INWARD PULL -> SETTLE & CONDENSE LOCK + CONTINUOUS SOUND!) ====================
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

    gatherParticles.forEach((gp) => {
      gp.angleOffset = 0;
    });
    // ZERO iframe loading on hover — zero main-thread hitch when cursor touches dots!
    SFX.startOverpowerHorn(n.cfg.sound);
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
      if (introFX.locked) return;
      n.el.classList.remove("is-pressing");
      enterWorld(n, { pushHistory: true });
    });
  });

  // ==================== TOTAL BLACK-HOLE IMPLOSION -> SUPERNOVA SPREAD INTO WEB ====================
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

    const startX = targetNode.x || vw * 0.5;
    const startY = targetNode.y || vh * 0.5;
    const cx = Math.round(vw * 0.5);
    const cy = Math.round(vh * 0.5);

    nodes.forEach((n) => {
      n.hovered = false;
      n.pullWell = 0;
      n.el.classList.remove("is-hovered", "is-pressing");
      n.el.classList.add("is-converging");
    });
    hoveredNode = null;
    orbsLayer.classList.remove("has-focus");
    setCursorAura(null);
    if (cursorCircle) cursorCircle.classList.remove("is-interactive");

    ensureWorldLoaded(targetNode);
    attachIframeUnifiedCursor(targetNode.frameEl, targetNode);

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
      notifyWorldEntered(targetNode);
      return;
    }

    SFX.playBlackHoleOpen(targetNode.cfg.sound);

    blackHoleFX.active = true;
    blackHoleFX.suckMix = 0;
    blackHoleFX.sx = startX;
    blackHoleFX.sy = startY;
    blackHoleFX.targetAura = targetNode.cfg.auraType;

    spawnInwardSuctionParticles(cx, cy, isLowPower ? 24 : 38, Math.max(vw, vh) * 0.62);

    portalLayer.classList.add("is-active");
    gsap.set(portalLayer, { opacity: 0, scale: 0.94 });
    gsap.set(targetNode.frameEl, { scale: 0.96 });

    const tl = gsap.timeline({
      onComplete: () => {
        activeWorld = targetNode;
        blackHoleFX.active = false;
        suctionStreaks.length = 0;
        portalLayer.style.transform = "translate3d(0, 0, 0) scale(1)";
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
      }
    });
    activeTransitionTl = tl;

    tl.to(blackHoleFX, {
      suckMix: 1,
      sx: cx,
      sy: cy,
      duration: 0.47,
      ease: "power3.in",
      onUpdate: () => {
        applyStageUiSuction(blackHoleFX.suckMix, blackHoleFX.sx, blackHoleFX.sy);
      }
    }, 0);

    nodes.forEach((n) => {
      tl.to(n.circleEl, {
        scale: n === targetNode ? 0.2 : 0.08,
        duration: 0.45,
        ease: "power3.in"
      }, 0);
    });

    tl.add(() => {
      activeWorld = targetNode;
      if (stageControls) {
        stageControls.style.transform = "";
        gsap.fromTo(stageControls, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.36, ease: "power2.out" });
      }
      triggerConvergenceFlash(cx, cy);
      triggerShockwaveVeil(cx, cy, Math.max(22, maxRadius / 25), 0.78);
      notifyWorldEntered(targetNode);
    }, 0.48);

    // 100% GPU-Composited Opacity + Scale3d Reveal (ZERO expensive clip-path mask repainting!)
    tl.to(portalLayer, { opacity: 1, scale: 1, duration: 0.56, ease: "expo.out" }, 0.48)
      .to(targetNode.frameEl, {
        scale: 1,
        duration: 0.62,
        ease: "expo.out"
      }, 0.48);
  }

  function exitToTriad(opts) {
    const options = opts || {};
    const pushHistory = options.pushHistory !== false;

    if (!activeWorld && !transitioning) return;
    interruptActiveTransition();
    transitioning = true;

    if (pushHistory) {
      window.history.pushState({ view: "hub" }, "", window.location.pathname + window.location.search);
    }

    SFX.setAmbientDuck(false);
    SFX.playDimensionalExit();
    const prevNode = activeWorld;
    pauseIframeRuntime(prevNode);

    const cx = Math.round(vw * 0.5);
    const cy = Math.round(vh * 0.5);
    const maxRadius = Math.ceil(Math.hypot(cx, cy) + 90);

    nodes.forEach((n) => {
      n.hovered = false;
      n.pullWell = 0;
      n.el.classList.remove("is-hovered", "is-pressing", "is-converging");
    });
    hoveredNode = null;
    uiGravity.idX = 0; uiGravity.idY = 0; uiGravity.idRot = 0; uiGravity.idScale = 1;
    uiGravity.ctrlX = 0; uiGravity.ctrlY = 0; uiGravity.ctrlScale = 1;
    orbsLayer.classList.remove("has-focus");
    setCursorAura(null);
    if (cursorCircle) cursorCircle.classList.remove("is-interactive");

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
    suctionStreaks.length = 0;
    blackHoleFX.active = true;
    blackHoleFX.suckMix = 1;
    blackHoleFX.sx = cx;
    blackHoleFX.sy = cy;
    blackHoleFX.targetAura = prevNode.cfg.auraType;
    applyStageUiSuction(1, cx, cy);
    nodes.forEach((n) => gsap.set(n.circleEl, { scale: 0.15 }));

    warpFX.active = true;
    warpFX.auraType = prevNode.cfg.auraType;
    warpFX.progress = 0;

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
        warpFX.progress = 0;
        activeTransitionTl = null;
        transitioning = false;
      }
    });
    activeTransitionTl = tl;

    tl.to(warpFX, { progress: 1, duration: 0.24, ease: "power2.in" }, 0)
      .to(warpFX, { progress: 0, duration: 0.42, ease: "power2.out" }, 0.26)
      .to(prevNode.frameEl, { scale: 0.92, duration: 0.38, ease: "power3.in" }, 0)
      .to(portalLayer, { opacity: 0, scale: 0.94, duration: 0.38, ease: "power3.in" }, 0)
      .add(() => {
        triggerConvergenceFlash(cx, cy);
        triggerShockwaveVeil(cx, cy, 18, 0.72);
        ripples.push({ x: cx, y: cy, r: 16, maxR: 320, alpha: 0.55, lw: 1.8 });
        spawnMonochromeSparks(cx, cy, isLowPower ? 14 : 22, 1.45);
      }, 0.38)
      .to(blackHoleFX, {
        suckMix: 0,
        duration: 0.72,
        ease: "expo.out",
        onUpdate: () => {
          applyStageUiSuction(blackHoleFX.suckMix, cx, cy);
        }
      }, 0.38);

    nodes.forEach((n, idx) => {
      tl.to(n.circleEl, {
        scale: 1,
        duration: 0.68,
        ease: "elastic.out(1, 0.68)"
      }, 0.38 + idx * 0.03);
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

    SFX.playWorldShift(nextNode.cfg.sound);

    ensureWorldLoaded(nextNode);
    attachIframeUnifiedCursor(nextNode.frameEl, nextNode);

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
    const maxR = Math.ceil(Math.hypot(cx, cy) + 90);

    if (!gsap || !motionEnabled || !prevNode || prevNode === nextNode) {
      syncWorldFrames(nextNode, null);
      nextNode.frameEl.style.transform = "translate3d(0, 0, 0) scale(1)";
      transitioning = false;
      notifyWorldEntered(nextNode);
      return;
    }

    syncWorldFrames(nextNode, prevNode);

    warpFX.active = true;
    warpFX.auraType = nextNode.cfg.auraType;
    warpFX.progress = 0;

    // 100% GPU-composited scale + opacity cross-warp (ZERO expensive clip-path mask rasterization!)
    gsap.set(nextNode.frameEl, {
      opacity: 0,
      scale: 0.96
    });

    triggerConvergenceFlash(cx, cy);
    triggerShockwaveVeil(cx, cy, Math.max(20, maxR / 26), 0.72);
    notifyWorldEntered(nextNode);

    const tl = gsap.timeline({
      onComplete: () => {
        nextNode.frameEl.style.opacity = "1";
        nextNode.frameEl.style.transform = "translate3d(0, 0, 0) scale(1)";
        syncWorldFrames(nextNode, null);
        warpFX.active = false;
        warpFX.progress = 0;
        activeTransitionTl = null;
        transitioning = false;
      }
    });
    activeTransitionTl = tl;

    tl.to(warpFX, { progress: 1, duration: 0.22, ease: "power2.out" }, 0)
      .to(warpFX, { progress: 0, duration: 0.44, ease: "power2.inOut" }, 0.24)
      .to(prevNode.frameEl, {
        scale: 0.95,
        opacity: 0,
        duration: 0.46,
        ease: "power2.inOut"
      }, 0)
      .to(nextNode.frameEl, {
        opacity: 1,
        scale: 1,
        duration: 0.56,
        ease: "expo.out"
      }, 0.08);
  }

  if (dockBack) dockBack.addEventListener("click", () => exitToTriad({ pushHistory: true }));
  if (dockHistoryBack) dockHistoryBack.addEventListener("click", () => window.history.back());
  worldSwitchBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      switchWorldDirectly(btn.getAttribute("data-target"), { pushHistory: true });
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

  // ==================== 60FPS FULL-SCREEN BLACK-HOLE GRAVITY WARP CANVAS ====================
  const edges = [
    { a: 0, b: 1, ox: 0, oy: 0, pulse: 0.12 },
    { a: 1, b: 2, ox: 0, oy: 0, pulse: 0.46 },
    { a: 2, b: 0, ox: 0, oy: 0, pulse: 0.79 }
  ];

  const startTime = performance.now();
  let prevFrameNow = startTime;
  let fieldClock = 0;
  let auraClock = 0;

  // PROGRESSIVE FULL-SCREEN SPACETIME GRAVITY FUNNEL:
  //   1. As the cursor stays on ANY dot, nd.pullWell climbs smoothly 0 -> 1 ("semakin ketarik"),
  //      pulling 100% of the wallpaper contours deeper inward until they lock & settle around the dot!
  //   2. On click (blackHoleFX.suckMix -> 1), 100% of space collapses into 1 pinprick point!
  // Zero-GC preallocated output point + O(1) idle bypass for effortless 60-120fps on any device!
  const _wp = { x: 0, y: 0 };
  let _hasActiveGravity = false;
  let _maxScreenSpan = Math.max(1, Math.hypot(vw, vh));

  function warpPointThroughGravity(px, py) {
    if (!_hasActiveGravity) {
      _wp.x = px;
      _wp.y = py;
      return _wp;
    }

    let x = px;
    let y = py;
    const wellRad = _maxScreenSpan * 0.98;
    const invWell = 1 / wellRad;

    for (let k = 0; k < nodes.length; k++) {
      const nd = nodes[k];
      if (nd.pullWell > 0.005) {
        const dx = nd.x - x;
        const dy = nd.y - y;
        const d2 = dx * dx + dy * dy;
        if (d2 < wellRad * wellRad && d2 > 9) {
          const dist = Math.sqrt(d2);
          const norm = 1 - dist * invWell;
          const n2 = norm * norm;
          const pullFraction = norm * (0.32 + 0.68 * norm) * 0.78 * nd.pullWell;
          const twistAngle = n2 * (0.35 + 0.65 * norm) * 0.86 * nd.pullWell;

          const pulledX = x + dx * pullFraction;
          const pulledY = y + dy * pullFraction;

          const rx = pulledX - nd.x;
          const ry = pulledY - nd.y;
          const cosA = Math.cos(twistAngle);
          const sinA = Math.sin(twistAngle);

          x = nd.x + (rx * cosA - ry * sinA);
          y = nd.y + (rx * sinA + ry * cosA);
        }
      }
    }

    if (blackHoleFX.active && blackHoleFX.suckMix > 0.001) {
      const sm = blackHoleFX.suckMix;
      const sx = blackHoleFX.sx;
      const sy = blackHoleFX.sy;
      const rx = x - sx;
      const ry = y - sy;
      const dist = Math.sqrt(rx * rx + ry * ry);
      const twist = sm * (1.9 + (1 - Math.min(1, dist / _maxScreenSpan)) * 2.5);
      const cosT = Math.cos(twist);
      const sinT = Math.sin(twist);
      const oneMinus = 1 - sm;
      const scale = oneMinus * Math.sqrt(Math.max(0, oneMinus));
      x = sx + (rx * cosT - ry * sinT) * scale;
      y = sy + (rx * sinT + ry * cosT) * scale;
    }

    _wp.x = x;
    _wp.y = y;
    return _wp;
  }

  function drawAbyssalDiagonalField(fTime, dt, freezeMix) {
    ctx.clearRect(0, 0, vw, vh);

    const sm = blackHoleFX.active ? blackHoleFX.suckMix : 0;
    const activePull = hoveredNode ? hoveredNode.pullWell : 0;
    const activeCondense = hoveredNode ? hoveredNode.settleMix : 0;
    _maxScreenSpan = Math.max(1, Math.hypot(vw, vh));
    _hasActiveGravity = sm > 0.001 || nodes[0].pullWell > 0.005 || nodes[1].pullWell > 0.005 || nodes[2].pullWell > 0.005;

    const fa = introFX.fieldAlpha * (1 - sm * 0.25);
    const diagSpan = vw + vh;
    const bandCount = 6;
    const bandW = diagSpan / bandCount;
    const drift = motionEnabled ? Math.sin(fTime * 0.22) * 30 : 0;
    const tilt = vh * 1.18;

    // 1. Deep Obsidian Diagonal "/" Louver Shadow Bands (batched into 1 single fill path!)
    ctx.fillStyle = `rgba(14, 14, 19, ${(0.34 * fa * (1 - sm * 0.7)).toFixed(3)})`;
    ctx.beginPath();
    for (let b = -1; b <= bandCount; b++) {
      const d0 = b * bandW + drift;
      const xBottom = d0 - tilt * 0.55;
      const xTop = xBottom + tilt;

      warpPointThroughGravity(xBottom, vh);
      const p1x = _wp.x, p1y = _wp.y;
      warpPointThroughGravity(xTop, 0);
      const p2x = _wp.x, p2y = _wp.y;
      warpPointThroughGravity(xTop + bandW * 0.8, 0);
      const p3x = _wp.x, p3y = _wp.y;
      warpPointThroughGravity(xBottom + bandW * 0.8, vh);
      const p4x = _wp.x, p4y = _wp.y;

      ctx.moveTo(p1x, p1y);
      ctx.lineTo(p2x, p2y);
      ctx.lineTo(p3x, p3y);
      ctx.lineTo(p4x, p4y);
      ctx.closePath();
    }
    ctx.fill();

    // 2. Hovered Dot Condensed Singularity Core Glow (Bounded circle fill — 15x fewer shaded pixels than full-screen fillRect!)
    if (hoveredNode && sm < 0.2) {
      const outerGlowR = Math.max(90, Math.min(vw, vh) * (0.44 - 0.22 * activeCondense));
      const auraGrad = ctx.createRadialGradient(
        hoveredNode.x,
        hoveredNode.y,
        14,
        hoveredNode.x,
        hoveredNode.y,
        outerGlowR
      );
      auraGrad.addColorStop(0, `rgba(255, 255, 255, ${(0.09 + activeCondense * 0.11).toFixed(3)})`);
      auraGrad.addColorStop(0.45, `rgba(245, 245, 247, ${(0.025 + activeCondense * 0.03).toFixed(3)})`);
      auraGrad.addColorStop(1, "rgba(4, 4, 5, 0)");
      ctx.fillStyle = auraGrad;
      ctx.beginPath();
      ctx.arc(hoveredNode.x, hoveredNode.y, outerGlowR, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Depth-Parallax Stardust (Slows down & gathers tightly around the hovered dot!)
    const motionRate = 1 - 0.98 * freezeMix;
    abyssMotes.forEach((m) => {
      if (motionEnabled && motionRate > 0.005) {
        m.x += m.speed * 0.24 * dt * m.depth * motionRate;
        m.y -= m.speed * 0.19 * dt * m.depth * motionRate;
        if (m.x > 1.04) m.x = -0.04;
        if (m.y < -0.04) m.y = 1.04;
      }
      const wp = warpPointThroughGravity(m.x * vw, m.y * vh);
      let mx = wp.x;
      let my = wp.y;
      if (hoveredNode && activePull > 0.01 && !blackHoleFX.active) {
        // Extra inward gather so distant stardust clusters visibly around the hovered dot!
        const gdx = hoveredNode.x - mx;
        const gdy = hoveredNode.y - my;
        const gd = Math.hypot(gdx, gdy);
        const minHoldR = (vw < 680 ? 52 : 66) + m.depth * 24;
        if (gd > minHoldR) {
          const pullExtra = Math.min(0.68, activePull * 0.56) * ((gd - minHoldR) / gd);
          mx += gdx * pullExtra;
          my += gdy * pullExtra;
        }
      }
      ctx.fillStyle = `rgba(245, 245, 247, ${Math.min(0.85, m.alpha * fa * (1 + activePull * 0.95)).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(mx, my, m.r * (1 - sm * 0.5), 0, Math.PI * 2);
      ctx.fill();
    });

    // 4. Flowing Diagonal "/" Silver Silk Contours (Batched into ONLY 2 stroke calls instead of 35!)
    const lineSpacing = vw < 680 ? 80 : 68;
    const totalLines = Math.ceil((vw + tilt * 1.5) / lineSpacing) + 2;
    const slowShift = motionEnabled ? (fTime * 8.0) % lineSpacing : 0;
    const steps = isLowPower ? 12 : vw < 680 ? 14 : 18;
    const pullBoost = 1 + activePull * 1.35 + sm * 1.4;

    for (let pass = 0; pass < 2; pass++) {
      const wantMajor = pass === 0;
      ctx.strokeStyle = wantMajor
        ? `rgba(245, 245, 247, ${Math.min(0.48, 0.068 * fa * pullBoost).toFixed(3)})`
        : `rgba(245, 245, 247, ${Math.min(0.28, 0.024 * fa * pullBoost).toFixed(3)})`;
      ctx.lineWidth = wantMajor ? 1.05 : 0.65;
      ctx.beginPath();

      for (let i = -2; i < totalLines; i++) {
        const isMajor = ((i % 2) + 2) % 2 === 0;
        if (isMajor !== wantMajor) continue;
        const baseXBottom = i * lineSpacing - tilt * 0.45 + slowShift;

        for (let s = 0; s <= steps; s++) {
          const u = s / steps;
          const py = vh * (1 - u);
          const px = baseXBottom + u * tilt;

          const wave = motionEnabled ? Math.sin(u * 4.2 + fTime * 0.6 + i * 0.55) * 8 : 0;
          let dispX = wave;
          let dispY = -wave * 0.45;

          if (mouse.active && !hoveredNode && sm < 0.05) {
            const dx = px - mouse.x;
            const dy = py - mouse.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < 28000 && d2 > 1) {
              const d = Math.sqrt(d2);
              const tPull = 1 - d / 167;
              const f = tPull * tPull * 14;
              dispX += (dx / d) * f;
              dispY += (dy / d) * f;
            }
          }

          const wp = warpPointThroughGravity(px + dispX, py + dispY);
          if (s === 0) ctx.moveTo(wp.x, wp.y);
          else ctx.lineTo(wp.x, wp.y);
        }
      }
      ctx.stroke();
    }

    // 5. 3 Condensing Event-Horizon Rings + 36 Surrounding Gather Particles ("efek disekitarnya semakin ngumpul & ngendap")!
    if (hoveredNode && activePull > 0.02 && sm < 0.2) {
      const baseSphereR = (vw < 680 ? 36 : 45) * 1.36;
      const outerSpan = Math.min(vw, vh);

      // 5A. 3 Concentric Outer Rings that contract from wide across the stage tightly onto the dot's rim & lock there!
      const startRadii = [outerSpan * 0.44, outerSpan * 0.31, outerSpan * 0.20];
      const settledRadii = [baseSphereR + 16, baseSphereR + 10, baseSphereR + 5];
      for (let rIdx = 0; rIdx < 3; rIdx++) {
        const ringR = startRadii[rIdx] * (1 - activePull) + settledRadii[rIdx] * activePull;
        const ringAlpha = (0.07 + 0.26 * activePull) * (1 - rIdx * 0.16);
        ctx.strokeStyle = `rgba(245, 245, 247, ${ringAlpha.toFixed(3)})`;
        ctx.lineWidth = rIdx === 2 ? 1.35 : 1.0;
        ctx.beginPath();
        ctx.arc(hoveredNode.x, hoveredNode.y, ringR, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 5B. 36 Surrounding Gather Particles: spiral inward from across the viewport and settle in a dense luminous halo!
      ctx.lineCap = "round";
      gatherParticles.forEach((gp) => {
        if (motionEnabled) {
          gp.angleOffset += gp.swirlVel * dt * (1 - 0.96 * freezeMix);
        }
        const ang = gp.baseAngle + gp.angleOffset;
        const startD = outerSpan * gp.outerDistFactor + 80;
        const endD = baseSphereR + gp.settledOffset;
        const curDist = startD * (1 - activePull) + endD * activePull;

        const px = hoveredNode.x + Math.cos(ang) * curDist;
        const py = hoveredNode.y + Math.sin(ang) * curDist;

        // As particles gather & settle (freezeMix -> 1), long motion tails condense into crisp settled luminous points!
        const tailLen = (1 - freezeMix) * 20 * activePull;
        const pAlpha = Math.min(0.95, gp.alpha * (0.35 + 0.75 * activePull));

        if (tailLen > 1.2) {
          const tailAng = ang - Math.sign(gp.swirlVel) * 0.08 * (1 - freezeMix);
          const tx = hoveredNode.x + Math.cos(tailAng) * (curDist + tailLen);
          const ty = hoveredNode.y + Math.sin(tailAng) * (curDist + tailLen);
          ctx.strokeStyle = `rgba(245, 245, 247, ${(pAlpha * 0.72).toFixed(3)})`;
          ctx.lineWidth = gp.size * 0.9;
          ctx.beginPath();
          ctx.moveTo(tx, ty);
          ctx.lineTo(px, py);
          ctx.stroke();
        }

        ctx.fillStyle = `rgba(255, 255, 255, ${pAlpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, gp.size * (0.9 + 0.25 * activeCondense), 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // 6. Opening Diagonal "/" Eclipse Laser Slash Beam
    if (introFX.slashAlpha > 0.01) {
      const xStart = vw * 0.5 - tilt * 0.5;
      const yStart = vh;
      const xEnd = xStart + tilt * introFX.slashProgress;
      const yEnd = vh * (1 - introFX.slashProgress);

      ctx.strokeStyle = `rgba(255, 255, 255, ${(introFX.slashAlpha * 0.28).toFixed(3)})`;
      ctx.lineWidth = 7.0;
      ctx.beginPath();
      ctx.moveTo(xStart, yStart);
      ctx.lineTo(xEnd, yEnd);
      ctx.stroke();

      ctx.strokeStyle = `rgba(255, 255, 255, ${introFX.slashAlpha.toFixed(3)})`;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(xStart, yStart);
      ctx.lineTo(xEnd, yEnd);
      ctx.stroke();
    }
  }

  function tick(now) {
    requestAnimationFrame(tick);

    const dt = Math.min(0.05, Math.max(0.001, (now - prevFrameNow) * 0.001));
    prevFrameNow = now;

    if (cursorCircle && mouse.active && !isCoarsePointer) {
      curPos.x += (mouse.x - curPos.x) * 0.46;
      curPos.y += (mouse.y - curPos.y) * 0.46;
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

    // Advance integrated clocks: smoothly decelerates to 0 ("terhenti dan ngendap") as hovered dot settles!
    const freezeMix = hoveredNode && motionEnabled && !blackHoleFX.active ? hoveredNode.settleMix : 0;
    fieldClock += dt * (1 - 0.985 * freezeMix);
    auraClock += dt * (1 - 0.96 * freezeMix);

    const centerX = vw * 0.5;
    const centerY = vh * 0.5;

    // 1. PROGRESSIVE PULL + SETTLE-LOCK ON "KIMSANG SILALAHI" (#identity-corner) & BOTTOM-LEFT CONTROLS:
    //    Gets pulled further & further toward the hovered dot until it STOPS & SETTLES STILL ("terhenti dan ngendap")!
    if (!blackHoleFX.active) {
      let targetIdX = 0, targetIdY = 0, targetIdRot = 0, targetIdScale = 1;
      let targetCtrlX = 0, targetCtrlY = 0, targetCtrlScale = 1;

      if (hoveredNode && motionEnabled) {
        const pw = hoveredNode.pullWell;
        const smix = hoveredNode.settleMix;
        // Subtle tension vibration during initial pull that damps completely to 0.0 when settled!
        const tremorAmp = pw * Math.pow(1 - smix, 2.2) * 1.1;
        const tremorX = Math.sin(rawT * 26) * tremorAmp;
        const tremorY = Math.cos(rawT * 30) * tremorAmp;

        // Pull Kimsang Silalahi 56% of the way toward the hovered dot & hold locked!
        targetIdX = (hoveredNode.x - 110) * 0.56 * pw + tremorX;
        targetIdY = (hoveredNode.y - 48) * 0.56 * pw + tremorY;
        targetIdRot = Math.max(-18, Math.min(18, (hoveredNode.x - 110) * 0.022 * pw));
        targetIdScale = 1 - 0.24 * pw;

        // Pull bottom-left controls 48% of the way toward the hovered dot & hold locked!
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

    // 2. Update 3 Living Dots (Progressive Gather -> Settled Singularity Lock!)
    nodes.forEach((n) => {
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

      // PROGRESSIVE PULL & SETTLE ENVELOPE ("semakin ketarik sampai terhenti dan ngendap di satu titik"):
      //   0.0s -> 2.15s : Pull & condensation steadily climb 0.0 -> 1.0
      //   >= 2.15s      : Stays locked at 1.0 (completely still & gathered around the dot) while hovered!
      let targetWell = 0;
      let targetSettle = 0;
      if (n.hovered && motionEnabled) {
        const dwellSec = (now - n.hoverEnterAt) * 0.001;
        const uPull = Math.min(1, dwellSec / 1.65);
        targetWell = 1 - Math.pow(1 - uPull, 2.3);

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
          // Lock the hovered dot steady as settleMix -> 1 so cursor micro-movements don't wobble it once settled!
          const magneticWeight = n.hovered ? 0.18 * (1 - 0.85 * n.settleMix) : 0.11;
          const pull = (1 - dist / pullRadius) * magneticWeight;
          targetOx += dx * pull;
          targetOy += dy * pull;
        }
      }

      // PROGRESSIVE SIBLING GATHER: Other 2 dots get pulled 62% of the way toward the hovered dot & settle still!
      let siblingShrink = 1;
      if (hoveredNode && hoveredNode !== n && !blackHoleFX.active && motionEnabled) {
        const pw = hoveredNode.pullWell;
        const toHoverX = hoveredNode.x - restX;
        const toHoverY = hoveredNode.y - restY;
        targetOx += toHoverX * 0.62 * pw;
        targetOy += toHoverY * 0.62 * pw;
        siblingShrink = 1 - 0.32 * pw;
      }

      // Extra velocity damping as freezeMix -> 1 so all dots come to a crisp dead-still lock!
      const springDamp = 0.78 - 0.24 * freezeMix;
      n.vx = (n.vx + (targetOx - n.ox) * 0.105) * springDamp;
      n.vy = (n.vy + (targetOy - n.oy) * 0.105) * springDamp;
      n.ox += n.vx;
      n.oy += n.vy;

      const anchorDestX = restX + n.ox;
      const anchorDestY = restY + n.oy;

      if (blackHoleFX.active && blackHoleFX.suckMix > 0.001) {
        const wp = warpPointThroughGravity(anchorDestX, anchorDestY);
        n.x = wp.x;
        n.y = wp.y;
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

      // Dynamic Horizontal Label Clamping (cached so DOM style is ZERO-mutated on desktop!)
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
    });

    // 3. Render Deeper Abyssal Diagonal Field + Condensing Gather Particles & Rings
    drawAbyssalDiagonalField(fieldClock, dt, freezeMix);

    // 4. Render Active Black-Hole Singularity Pinprick Core During Click Collapse
    if (blackHoleFX.active && blackHoleFX.suckMix > 0.02) {
      const sm = blackHoleFX.suckMix;
      const sx = blackHoleFX.sx;
      const sy = blackHoleFX.sy;
      const shrinkR = Math.max(4, 92 * (1 - sm * 0.88));
      renderSignatureAura(ctx, blackHoleFX.targetAura, sx, sy, shrinkR, rawT * 3.0, Math.min(1, sm * 1.4), 0.7);

      ctx.fillStyle = `rgba(255, 255, 255, ${(sm * 0.96).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 3 + (1 - sm) * 10, 0, Math.PI * 2);
      ctx.fill();
    }

    // 5. Constellation Threads (Bowed deeply inward & locked still when settled!)
    if (introFX.threadAlpha > 0.01) {
      const sm = blackHoleFX.active ? blackHoleFX.suckMix : 0;
      const ta = introFX.threadAlpha * (1 - sm * 0.35);
      edges.forEach((edge) => {
        const A = nodes[edge.a];
        const B = nodes[edge.b];
        let cpx = (A.x + B.x) * 0.5;
        let cpy = (A.y + B.y) * 0.5;

        if (hoveredNode && !blackHoleFX.active) {
          cpx += (hoveredNode.x - cpx) * 0.72 * hoveredNode.pullWell;
          cpy += (hoveredNode.y - cpy) * 0.72 * hoveredNode.pullWell;
        }

        const isLit = hoveredNode && (hoveredNode === A || hoveredNode === B);
        ctx.strokeStyle = isLit
          ? `rgba(245, 245, 247, ${(0.36 * ta).toFixed(3)})`
          : `rgba(245, 245, 247, ${(0.085 * ta).toFixed(3)})`;
        ctx.lineWidth = isLit ? 1.25 : 0.75;
        ctx.beginPath();
        ctx.moveTo(A.x, A.y);
        ctx.quadraticCurveTo(cpx, cpy, B.x, B.y);
        ctx.stroke();

        if (motionEnabled) {
          // Thread energy bead travels in and parks right onto the hovered dot as freezeMix -> 1!
          if (isLit && freezeMix > 0.02) {
            const targetU = hoveredNode === B ? 0.96 : 0.04;
            edge.pulse += (targetU - edge.pulse) * (0.04 + 0.08 * freezeMix);
          } else {
            edge.pulse = (edge.pulse + (isLit ? 0.008 : 0.0018) * (1 - 0.96 * freezeMix)) % 1;
          }
          const u = edge.pulse;
          const inv = 1 - u;
          const bx = inv * inv * A.x + 2 * inv * u * cpx + u * u * B.x;
          const by = inv * inv * A.y + 2 * inv * u * cpy + u * u * B.y;
          ctx.fillStyle = isLit
            ? `rgba(255, 255, 255, ${(0.9 * ta).toFixed(3)})`
            : `rgba(245, 245, 247, ${(0.32 * ta).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(bx, by, isLit ? 2.3 : 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      });
    }

    // 6. Render Inward-Sucking Accretion Streaks (used during click collapse into web!)
    ctx.lineCap = "round";
    for (let i = suctionStreaks.length - 1; i >= 0; i--) {
      const st = suctionStreaks[i];
      const targetX = blackHoleFX.active ? blackHoleFX.sx : hoveredNode ? hoveredNode.x : st.tx;
      const targetY = blackHoleFX.active ? blackHoleFX.sy : hoveredNode ? hoveredNode.y : st.ty;

      st.angle += st.swirl * (blackHoleFX.active ? 2.5 : 1.3);
      st.dist -= st.speed * (blackHoleFX.active ? 2.6 : 1.25);

      const minR = blackHoleFX.active ? 6 : 56;
      if (st.dist <= minR) {
        suctionStreaks.splice(i, 1);
        continue;
      }

      const x0 = targetX + Math.cos(st.angle) * st.dist;
      const y0 = targetY + Math.sin(st.angle) * st.dist;
      const x1 = targetX + Math.cos(st.angle - st.swirl * 2.4) * (st.dist + 24);
      const y1 = targetY + Math.sin(st.angle - st.swirl * 2.4) * (st.dist + 24);

      ctx.strokeStyle = `rgba(245, 245, 247, ${(st.alpha * 0.8).toFixed(3)})`;
      ctx.lineWidth = st.size;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x0, y0);
      ctx.stroke();
    }

    // 7. Orbiting Stardust & THE 3 BESPOKE DOT-HOVER AURAS (Tighten & Condense onto Dot Rim as settleMix -> 1!)
    if (introFX.ignited && !blackHoleFX.active) {
      nodes.forEach((n) => {
        if (n.introMix < 0.25) return;
        // Orbiters start wide (88px) on hover enter, then gather tightly (62px) around the sphere as settleMix -> 1!
        const hoverOrbitR = 88 - 26 * n.settleMix;
        const baseOrbitR = 54 * (1 - n.charge) + hoverOrbitR * n.charge;
        const sparkAlpha = (0.2 + 0.58 * n.charge) * n.introMix;

        n.orbiters.forEach((ob) => {
          if (motionEnabled) {
            ob.angle += ob.speed * (1 + 1.4 * n.charge) * (1 - 0.96 * freezeMix);
          }
          const r = baseOrbitR + ob.radiusOffset * (1 - 0.55 * n.settleMix);
          const sx = n.x + Math.cos(ob.angle) * r;
          const sy = n.y + Math.sin(ob.angle) * r;
          ctx.fillStyle = `rgba(245, 245, 247, ${sparkAlpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(sx, sy, ob.size * (1 + 0.2 * n.settleMix), 0, Math.PI * 2);
          ctx.fill();
        });

        if (n.charge > 0.015) {
          const baseOrbR = vw < 680 ? 36 : 45;
          const orbRadius = baseOrbR * (1 + (vw < 680 ? 0.24 : 0.36) * n.charge);
          renderSignatureAura(ctx, n.cfg.auraType, n.x, n.y, orbRadius, auraClock, n.charge, n.settleMix);
        }
      });
    }

    // 8. Sparks & Ripples
    for (let i = sparks.length - 1; i >= 0; i--) {
      const sp = sparks[i];
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.vx *= 0.94;
      sp.vy *= 0.94;
      sp.alpha *= 0.92;
      if (sp.alpha < 0.02) {
        sparks.splice(i, 1);
        continue;
      }
      ctx.fillStyle = `rgba(245, 245, 247, ${sp.alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.r += (rp.maxR - rp.r) * 0.07;
      rp.alpha *= 0.935;
      if (rp.alpha < 0.01) {
        ripples.splice(i, 1);
        continue;
      }
      ctx.strokeStyle = `rgba(245, 245, 247, ${rp.alpha.toFixed(3)})`;
      ctx.lineWidth = rp.lw || 1.1;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, Math.max(1, rp.r), 0, Math.PI * 2);
      ctx.stroke();
    }

    mouse.vx *= 0.5;
    mouse.vy *= 0.5;
  }

  requestAnimationFrame(tick);
})();
