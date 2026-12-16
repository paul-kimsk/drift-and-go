export class CarAudioEngine {
  constructor() {
    this.ctx = null;
    this.started = false;
    this.muted = false;
    this.masterGain = null;

    // Engine nodes
    this.engineGain = null;
    this.engineFilter = null;
    this.oscMain = null;
    this.oscSub = null;
    this.oscHarm = null;
    this.oscTurbo = null;
    this.turboGain = null;

    // Tire screech nodes
    this.screechGain = null;
    this.screechFilter = null;
    this.screechToneOsc = null;
    this.screechToneGain = null;

    // Nitro booster nodes
    this.nitroGain = null;
    this.nitroFilter = null;

    // 🎵 In-Game Multi-Track Music Player ([P] Jukebox!)
    this.musicGain = null;
    this.musicTrackIdx = -1; // -1 = OFF, 0..3 = 4 catchy procedural tracks!
    this.musicStep = 0;
    this.musicTimer = null;

    // 🚨 Police Car Siren ([6] key!)
    this.sirenActive = false;
    this.sirenTimer = null;

    this.noiseBuffer = null;
  }

  init() {
    if (this.started) {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      return;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.started = true;

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.muted ? 0 : 0.72;
    this.masterGain.connect(this.ctx.destination);

    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = 0.44;
    this.musicGain.connect(this.masterGain);

    // Pre-generate 2 seconds of white noise for tire screech, nitro, turbo BOV, and crashes
    const bufLen = this.ctx.sampleRate * 2;
    this.noiseBuffer = this.ctx.createBuffer(1, bufLen, this.ctx.sampleRate);
    const data = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    this._setupEngine();
    this._setupTireScreech();
    this._setupNitroRoar();
  }

  _makeDistortionCurve(amount = 22) {
    const samples = 44100;
    const curve = new Float32Array(samples);
    const deg = Math.PI / 180;
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      curve[i] = ((3 + amount) * x * 20 * deg) / (Math.PI + amount * Math.abs(x));
    }
    return curve;
  }

  _setupEngine() {
    const ctx = this.ctx;

    this.engineFilter = ctx.createBiquadFilter();
    this.engineFilter.type = 'lowpass';
    this.engineFilter.frequency.value = 260;
    this.engineFilter.Q.value = 2.6;

    const shaper = ctx.createWaveShaper();
    shaper.curve = this._makeDistortionCurve(16);
    shaper.oversample = '2x';

    // Subtle exhaust resonator peaking filter for sporty growl
    const exhaustBody = ctx.createBiquadFilter();
    exhaustBody.type = 'peaking';
    exhaustBody.frequency.value = 180;
    exhaustBody.Q.value = 1.4;
    exhaustBody.gain.value = 6;

    this.engineGain = ctx.createGain();
    this.engineGain.gain.value = 0.2;

    shaper.connect(this.engineFilter);
    this.engineFilter.connect(exhaustBody);
    exhaustBody.connect(this.engineGain);
    this.engineGain.connect(this.masterGain);

    // Main firing frequency (sawtooth)
    this.oscMain = ctx.createOscillator();
    this.oscMain.type = 'sawtooth';
    this.oscMain.frequency.value = 50;
    const gMain = ctx.createGain();
    gMain.gain.value = 0.45;
    this.oscMain.connect(gMain).connect(shaper);

    // Deep sub-octave exhaust rumble
    this.oscSub = ctx.createOscillator();
    this.oscSub.type = 'triangle';
    this.oscSub.frequency.value = 25;
    const gSub = ctx.createGain();
    gSub.gain.value = 0.52;
    this.oscSub.connect(gSub).connect(shaper);

    // Inline-6 / V6 1.5x harmonic overtone
    this.oscHarm = ctx.createOscillator();
    this.oscHarm.type = 'sawtooth';
    this.oscHarm.frequency.value = 75.2;
    const gHarm = ctx.createGain();
    gHarm.gain.value = 0.24;
    this.oscHarm.connect(gHarm).connect(shaper);

    // Turbocharger spool whine
    this.oscTurbo = ctx.createOscillator();
    this.oscTurbo.type = 'sine';
    this.oscTurbo.frequency.value = 1400;
    this.turboGain = ctx.createGain();
    this.turboGain.gain.value = 0.0;
    this.oscTurbo.connect(this.turboGain).connect(this.masterGain);

    this.oscMain.start();
    this.oscSub.start();
    this.oscHarm.start();
    this.oscTurbo.start();
  }

  _setupTireScreech() {
    const ctx = this.ctx;
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    noise.loop = true;

    this.screechFilter = ctx.createBiquadFilter();
    this.screechFilter.type = 'bandpass';
    this.screechFilter.frequency.value = 1480;
    this.screechFilter.Q.value = 6.5;

    this.screechGain = ctx.createGain();
    this.screechGain.gain.value = 0.0;

    noise.connect(this.screechFilter);
    this.screechFilter.connect(this.screechGain);
    this.screechGain.connect(this.masterGain);
    noise.start();

    // Subtle tonal tire rubber squeal resonance
    this.screechToneOsc = ctx.createOscillator();
    this.screechToneOsc.type = 'triangle';
    this.screechToneOsc.frequency.value = 920;
    const toneFilter = ctx.createBiquadFilter();
    toneFilter.type = 'bandpass';
    toneFilter.frequency.value = 1150;
    toneFilter.Q.value = 4;
    this.screechToneGain = ctx.createGain();
    this.screechToneGain.gain.value = 0.0;

    this.screechToneOsc.connect(toneFilter);
    toneFilter.connect(this.screechToneGain);
    this.screechToneGain.connect(this.masterGain);
    this.screechToneOsc.start();
  }

  _setupNitroRoar() {
    const ctx = this.ctx;
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    noise.loop = true;

    this.nitroFilter = ctx.createBiquadFilter();
    this.nitroFilter.type = 'bandpass';
    this.nitroFilter.frequency.value = 420;
    this.nitroFilter.Q.value = 0.8;

    this.nitroGain = ctx.createGain();
    this.nitroGain.gain.value = 0.0;

    noise.connect(this.nitroFilter);
    this.nitroFilter.connect(this.nitroGain);
    this.nitroGain.connect(this.masterGain);
    noise.start();
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.72, this.ctx.currentTime, 0.03);
    }
  }

  update(state) {
    if (!this.started || !this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;

    // 1. Bugatti Chiron 8.0L W16 Quad-Turbo engine pitch & deep growl
    const rpmNorm = Math.max(0, Math.min(1, (state.rpm - 850) / 7600));
    const baseFreq = 38 + rpmNorm * 235 + (state.boosting ? 30 : 0);

    this.oscMain.frequency.setTargetAtTime(baseFreq, now, 0.025);
    this.oscSub.frequency.setTargetAtTime(baseFreq * 0.5, now, 0.025);
    // W16 distinctive dual-bank harmonic richness
    this.oscHarm.frequency.setTargetAtTime(baseFreq * 1.998, now, 0.025);

    // Filter opens wide under throttle & quad-turbo boost
    const load = state.throttle * 0.7 + (state.boosting ? 0.5 : 0);
    const cutoff = 230 + rpmNorm * 1850 + load * 1050;
    this.engineFilter.frequency.setTargetAtTime(cutoff, now, 0.035);

    let engineVol = state.engineOff ? 0 : 0.18 + rpmNorm * 0.15 + load * 0.08;
    if (state.engineHealth < 35 && Math.random() < 0.12) {
      engineVol *= 0.6;
    }
    this.engineGain.gain.setTargetAtTime(engineVol, now, 0.04);

    // Quad-turbocharger high-pressure spool whine
    const turboPitch = 1350 + rpmNorm * 3000 + (state.boosting ? 1300 : 0);
    const turboVol = state.engineOff ? 0 : Math.max(0, (rpmNorm - 0.2) * 0.034) + (state.boosting ? 0.032 : 0);
    this.oscTurbo.frequency.setTargetAtTime(turboPitch, now, 0.045);
    this.turboGain.gain.setTargetAtTime(turboVol, now, 0.055);

    // 2. Tire screech / drift squeal
    const targetScreech = state.isDrifting ? 0.05 + state.driftIntensity * 0.19 : 0.0;
    const screechPitch = 1280 + state.driftIntensity * 540 + Math.min(300, state.speed * 4);
    this.screechFilter.frequency.setTargetAtTime(screechPitch, now, 0.04);
    this.screechGain.gain.setTargetAtTime(targetScreech, now, 0.05);

    this.screechToneOsc.frequency.setTargetAtTime(760 + state.driftIntensity * 380, now, 0.05);
    this.screechToneGain.gain.setTargetAtTime(state.isDrifting ? state.driftIntensity * 0.038 : 0, now, 0.05);

    // 3. Nitro jet afterburner roar
    const nitroVol = state.boosting ? 0.28 : 0.0;
    this.nitroGain.gain.setTargetAtTime(nitroVol, now, 0.05);
    this.nitroFilter.frequency.setTargetAtTime(state.boosting ? 560 + rpmNorm * 420 : 300, now, 0.06);
  }

  /**
   * Turbo Blow-Off Valve "Pssshh!" + Exhaust Pop on gear upshift!
   */
  playUpshiftBov() {
    if (!this.started || !this.ctx || this.muted) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Highpass noise burst for turbo BOV flutter
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(3400, now);
    hp.frequency.exponentialRampToValueAtTime(1600, now + 0.18);
    hp.Q.value = 3.0;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.11, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.19);

    src.connect(hp).connect(g).connect(this.masterGain);
    src.start(now);
    src.stop(now + 0.2);

    // Quick bassy exhaust backfire pop
    const popOsc = ctx.createOscillator();
    popOsc.type = 'triangle';
    popOsc.frequency.setValueAtTime(125, now);
    popOsc.frequency.exponentialRampToValueAtTime(38, now + 0.09);
    const popG = ctx.createGain();
    popG.gain.setValueAtTime(0.22, now);
    popG.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    popOsc.connect(popG).connect(this.masterGain);
    popOsc.start(now);
    popOsc.stop(now + 0.1);
  }

  /**
   * Boost Pad Whoosh Sound
   */
  playBoostPad() {
    if (!this.started || !this.ctx || this.muted) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.35);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.42);

    osc.connect(g).connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.44);
  }

  /**
   * Realistic layered metallic crash + crunch + glass shatter
   */
  playCrash(intensity = 0.6, includeGlass = false) {
    if (!this.started || !this.ctx || this.muted) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const vol = Math.max(0.18, Math.min(1.0, intensity));

    // 1. Heavy chassis thud
    const thud = ctx.createOscillator();
    thud.type = 'triangle';
    thud.frequency.setValueAtTime(115 + vol * 40, now);
    thud.frequency.exponentialRampToValueAtTime(26, now + 0.24);
    const thudG = ctx.createGain();
    thudG.gain.setValueAtTime(0.65 * vol, now);
    thudG.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    thud.connect(thudG).connect(this.masterGain);
    thud.start(now);
    thud.stop(now + 0.28);

    // 2. Crumpling sheet metal noise crunch
    const crunch = ctx.createBufferSource();
    crunch.buffer = this.noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(900 + vol * 650, now);
    bp.frequency.exponentialRampToValueAtTime(260, now + 0.38);
    bp.Q.value = 1.1;

    const crunchG = ctx.createGain();
    crunchG.gain.setValueAtTime(0.55 * vol, now);
    crunchG.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
    crunch.connect(bp).connect(crunchG).connect(this.masterGain);
    crunch.start(now);
    crunch.stop(now + 0.44);

    // 3. Metallic clang harmonic
    const clang = ctx.createOscillator();
    clang.type = 'square';
    clang.frequency.setValueAtTime(340 + Math.random() * 140, now);
    clang.frequency.exponentialRampToValueAtTime(120, now + 0.18);
    const clangG = ctx.createGain();
    clangG.gain.setValueAtTime(0.18 * vol, now);
    clangG.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    clang.connect(clangG).connect(this.masterGain);
    clang.start(now);
    clang.stop(now + 0.22);

    // 4. Glass shatter sparkles on heavy frontal hits
    if (includeGlass && vol > 0.35) {
      const glass = ctx.createBufferSource();
      glass.buffer = this.noiseBuffer;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 4600;
      const glassG = ctx.createGain();
      glassG.gain.setValueAtTime(0.28 * vol, now + 0.02);
      glassG.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
      glass.connect(hp).connect(glassG).connect(this.masterGain);
      glass.start(now + 0.02);
      glass.stop(now + 0.38);
    }
  }

  playConeHit() {
    if (!this.started || !this.ctx || this.muted) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(210, now);
    osc.frequency.exponentialRampToValueAtTime(65, now + 0.1);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.24, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(g).connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  /**
   * ◀️▶️ Authentic Real-Car Turn Signal Relay Click-Clack ("딸깍 / 톡!")
   */
  playTurnSignalClick(isOn = true) {
    if (!this.started || !this.ctx || this.muted) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(isOn ? 1320 : 940, now);
    osc.frequency.exponentialRampToValueAtTime(isOn ? 420 : 300, now + 0.022);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.16, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.026);
    osc.connect(g).connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.03);
  }

  /**
   * Loud sharp security alarm BEEP ("삐-삐-삐!") on wrong keypad password!
   */
  playSecurityBeep() {
    if (!this.started || !this.ctx || this.muted) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'square';
    osc.frequency.setValueAtTime(1180, now);
    osc.frequency.setValueAtTime(920, now + 0.08);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(g).connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  /**
   * Supersonic Missile Launch Whoosh!
   */
  playMissileLaunch() {
    if (!this.started || !this.ctx || this.muted) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1400, now);
    bp.frequency.exponentialRampToValueAtTime(420, now + 0.65);
    bp.Q.value = 1.4;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.45, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
    src.connect(bp).connect(g).connect(this.masterGain);
    src.start(now);
    src.stop(now + 0.72);

    const whistle = ctx.createOscillator();
    whistle.type = 'sawtooth';
    whistle.frequency.setValueAtTime(620, now);
    whistle.frequency.exponentialRampToValueAtTime(180, now + 0.45);
    const wg = ctx.createGain();
    wg.gain.setValueAtTime(0.14, now);
    wg.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
    whistle.connect(wg).connect(this.masterGain);
    whistle.start(now);
    whistle.stop(now + 0.5);
  }

  /**
   * Earth-Shaking Nuclear Detonation Sub-Bass Boom + Thunderous Shockwave!
   */
  playNukeExplosion(isMega = false) {
    if (!this.started || !this.ctx || this.muted) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const dur = isMega ? 2.8 : 2.1;

    // 1. Massive Seismic Sub-Bass Shockwave Drop
    const sub = ctx.createOscillator();
    sub.type = 'triangle';
    sub.frequency.setValueAtTime(isMega ? 92 : 110, now);
    sub.frequency.exponentialRampToValueAtTime(18, now + dur);
    const subG = ctx.createGain();
    subG.gain.setValueAtTime(0.95, now);
    subG.gain.exponentialRampToValueAtTime(0.001, now + dur);
    sub.connect(subG).connect(this.masterGain);
    sub.start(now);
    sub.stop(now + dur + 0.05);

    // 2. Rolling Thunderous Blast Noise
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    noise.loop = true;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(isMega ? 1600 : 1200, now);
    lp.frequency.exponentialRampToValueAtTime(110, now + dur);

    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.78, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + dur);

    noise.connect(lp).connect(ng).connect(this.masterGain);
    noise.start(now);
    noise.stop(now + dur + 0.05);
  }

  /**
   * Crisp 9mm / Tactical Pistol Gunshot Crack!
   */
  playGunshot() {
    if (!this.started || !this.ctx || this.muted) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Sharp punchy crack burst
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(1900, now);
    hp.frequency.exponentialRampToValueAtTime(520, now + 0.14);
    hp.Q.value = 0.9;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.68, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    src.connect(hp).connect(g).connect(this.masterGain);
    src.start(now);
    src.stop(now + 0.18);

    // Quick low-mid barrel thump
    const pop = ctx.createOscillator();
    pop.type = 'triangle';
    pop.frequency.setValueAtTime(240, now);
    pop.frequency.exponentialRampToValueAtTime(52, now + 0.08);
    const pg = ctx.createGain();
    pg.gain.setValueAtTime(0.45, now);
    pg.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    pop.connect(pg).connect(this.masterGain);
    pop.start(now);
    pop.stop(now + 0.1);
  }

  /**
   * Bright Arcade Coin Chime for Drift Coins!
   */
  playCoinEarn() {
    if (!this.started || !this.ctx || this.muted) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    [987.77, 1318.51].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.065);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.18, now + idx * 0.065);
      g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.065 + 0.18);
      osc.connect(g).connect(this.masterGain);
      osc.start(now + idx * 0.065);
      osc.stop(now + idx * 0.065 + 0.2);
    });
  }

  /**
   * Crisp Convenience Store Cash Register / Purchase Success Jingle!
   */
  playCashRegister() {
    if (!this.started || !this.ctx || this.muted) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    [784, 1046.5, 1568].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.055);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.22, now + idx * 0.055);
      g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.055 + 0.24);
      osc.connect(g).connect(this.masterGain);
      osc.start(now + idx * 0.055);
      osc.stop(now + idx * 0.055 + 0.26);
    });
  }

  /**
   * 🚨 Classic Police Car "WEE-WOO" Siren ([6] key!)
   */
  setPoliceSiren(on) {
    this.sirenActive = !!on;
    if (this.sirenTimer) {
      clearInterval(this.sirenTimer);
      this.sirenTimer = null;
    }
    if (!this.sirenActive) return;
    if (!this.started) this.init();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    const triggerSweep = () => {
      if (!this.sirenActive || !this.ctx || this.muted) return;
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc2.type = 'triangle';
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1150, now);
      filter.Q.setValueAtTime(1.0, now);

      osc.frequency.setValueAtTime(660, now);
      osc.frequency.exponentialRampToValueAtTime(1480, now + 0.42);
      osc.frequency.exponentialRampToValueAtTime(660, now + 0.86);
      osc2.frequency.setValueAtTime(666, now);
      osc2.frequency.exponentialRampToValueAtTime(1490, now + 0.42);
      osc2.frequency.exponentialRampToValueAtTime(666, now + 0.86);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.28, now + 0.05);
      gain.gain.setValueAtTime(0.28, now + 0.78);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.88);

      osc.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc2.start(now);
      osc.stop(now + 0.9);
      osc2.stop(now + 0.9);
    };
    triggerSweep();
    this.sirenTimer = setInterval(triggerSweep, 880);
  }

  /**
   * ⚔️ Realistic Japanese Katana Metallic Unsheathe Sound ("SHIIING!!")
   */
  playKatanaDraw() {
    if (!this.started || !this.ctx || this.muted) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // 1. Crisp metallic steel-on-scabbard scrape noise sweep
    const scrape = ctx.createBufferSource();
    scrape.buffer = this.noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1900, now);
    bp.frequency.exponentialRampToValueAtTime(6200, now + 0.22);
    bp.Q.value = 3.2;
    const sg = ctx.createGain();
    sg.gain.setValueAtTime(0.01, now);
    sg.gain.linearRampToValueAtTime(0.32, now + 0.05);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    scrape.connect(bp).connect(sg).connect(this.masterGain);
    scrape.start(now);
    scrape.stop(now + 0.28);

    // 2. Shimmering ringing Nichirin steel harmonics ("SHING!")
    [2480, 3920, 5860, 7420].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq * 0.96, now + 0.02);
      osc.frequency.exponentialRampToValueAtTime(freq, now + 0.09);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now + 0.02);
      g.gain.linearRampToValueAtTime(0.11 / (idx + 1), now + 0.045);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 0.52 - idx * 0.07);
      osc.connect(g).connect(this.masterGain);
      osc.start(now + 0.02);
      osc.stop(now + 0.55);
    });
  }

  /**
   * ⚔️🌊 Realistic Razor-Sharp Katana Slash ("SHWOOOSH-SHING!!" air cleave + steel edge ring!)
   */
  playKatanaSlash() {
    if (!this.started || !this.ctx || this.muted) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // 1. High-velocity air cleave blade whoosh (fast upward-then-downward resonant sweep!)
    const whoosh = ctx.createBufferSource();
    whoosh.buffer = this.noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(420, now);
    bp.frequency.exponentialRampToValueAtTime(2900 + Math.random() * 500, now + 0.075);
    bp.frequency.exponentialRampToValueAtTime(340, now + 0.24);
    bp.Q.value = 1.9;
    const wg = ctx.createGain();
    wg.gain.setValueAtTime(0.01, now);
    wg.gain.linearRampToValueAtTime(0.58, now + 0.055);
    wg.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    whoosh.connect(bp).connect(wg).connect(this.masterGain);
    whoosh.start(now);
    whoosh.stop(now + 0.28);

    // 2. Crisp razor-edge metallic shimmer slice ("SHING!")
    const pitchJitter = 0.94 + Math.random() * 0.14;
    [3400, 5200, 7100].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * pitchJitter * 1.15, now + 0.025);
      osc.frequency.exponentialRampToValueAtTime(freq * pitchJitter * 0.88, now + 0.21);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now + 0.025);
      g.gain.linearRampToValueAtTime(0.095 / (idx + 1), now + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 0.24);
      osc.connect(g).connect(this.masterGain);
      osc.start(now + 0.025);
      osc.stop(now + 0.26);
    });

    // 3. Punchy close-range sword air-snap thump
    const snap = ctx.createOscillator();
    snap.type = 'triangle';
    snap.frequency.setValueAtTime(195, now + 0.015);
    snap.frequency.exponentialRampToValueAtTime(52, now + 0.11);
    const snG = ctx.createGain();
    snG.gain.setValueAtTime(0.24, now + 0.015);
    snG.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    snap.connect(snG).connect(this.masterGain);
    snap.start(now + 0.015);
    snap.stop(now + 0.13);
  }

  // ==================== 🎵 IN-GAME FULL-LENGTH 4-TRACK WEB AUDIO MUSIC JUKEBOX ([P]) ====================
  _midiToFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  getMusicTracks() {
    if (this._fullTracksCache) return this._fullTracksCache;

    const repeatArr = (arr, times) => {
      const out = [];
      for (let i = 0; i < times; i++) out.push(...arr);
      return out;
    };
    const concat = (...arrs) => [].concat(...arrs);

    // Helper: transpose a 16-step melody riff with an optional bass-root first two notes
    const megaloBar = (rootMidi) => [rootMidi, rootMidi, 74, 0, 69, 0, 0, 68, 0, 67, 0, 65, 0, 62, 65, 67];
    const megaloLeadHigh = [
      74, 0, 74, 77, 81, 0, 79, 77, 74, 0, 72, 74, 77, 0, 74, 0,
      72, 0, 72, 76, 79, 0, 77, 76, 72, 0, 69, 72, 76, 0, 72, 0,
      70, 0, 70, 74, 77, 0, 76, 74, 70, 0, 69, 70, 74, 0, 77, 0,
      76, 0, 79, 0, 81, 0, 79, 77, 76, 74, 72, 74, 76, 0, 79, 0,
    ];
    const megaloChorusLead = [
      81, 0, 81, 0, 81, 79, 77, 74, 77, 0, 79, 0, 81, 0, 74, 0,
      79, 0, 79, 0, 79, 77, 76, 72, 76, 0, 77, 0, 79, 0, 72, 0,
      77, 0, 77, 0, 77, 76, 74, 70, 74, 0, 76, 0, 77, 0, 79, 0,
      81, 0, 84, 0, 86, 0, 84, 81, 79, 77, 76, 74, 76, 77, 79, 81,
    ];
    const megaloBridgeLead = [
      74, 0, 0, 0, 69, 0, 0, 0, 72, 0, 0, 0, 67, 0, 0, 0,
      70, 0, 0, 0, 65, 0, 0, 0, 69, 0, 72, 0, 76, 0, 79, 0,
      74, 0, 77, 0, 81, 0, 77, 0, 72, 0, 76, 0, 79, 0, 76, 0,
      70, 74, 77, 81, 79, 77, 76, 74, 72, 74, 76, 77, 79, 81, 84, 86,
    ];
    const megalo4Bass = [
      38, 0, 38, 0, 45, 0, 38, 0, 38, 0, 41, 0, 43, 0, 45, 0,
      36, 0, 36, 0, 43, 0, 36, 0, 36, 0, 40, 0, 43, 0, 40, 0,
      35, 0, 35, 0, 42, 0, 35, 0, 35, 0, 38, 0, 42, 0, 38, 0,
      34, 0, 34, 0, 41, 0, 34, 0, 33, 0, 36, 0, 40, 0, 45, 0,
    ];
    const megalo4Chords = [
      [50, 53, 57], null, null, null, null, null, null, null, [50, 53, 57], null, null, null, null, null, null, null,
      [48, 52, 55], null, null, null, null, null, null, null, [48, 52, 55], null, null, null, null, null, null, null,
      [47, 50, 54], null, null, null, null, null, null, null, [46, 50, 53], null, null, null, null, null, null, null,
      [46, 50, 53], null, null, null, null, null, null, null, [45, 49, 52], null, null, null, null, null, null, null,
    ];
    const dQuiet = repeatArr([0], 16);
    const dKick4 = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 0];
    const dKickDrive = [1, 0, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 0, 1, 0];
    const dSnare4 = [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1];
    const dSnareRoll = [0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 1, 1, 1, 1];
    const dHat8 = [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0];
    const dHat16 = [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1];

    // TRACK 0: 256-step (16-bar, ~30s) FULL SANS MEGALO GROOVE (Intro -> Main Riff -> High Verse -> Chorus -> Bridge -> Final Chorus!)
    const sansIntroRiff = concat(megaloBar(62), megaloBar(60), megaloBar(59), megaloBar(58));
    const sansTrack = {
      id: 'sans_groove',
      name: '💀⚡ 샌즈 메가로 풀버전 (SANS MEGALO FULL SONG)',
      bpm: 132,
      length: 320, // 20 full bars (~36 seconds before smooth loop!)
      leadWave: 'square',
      harmWave: 'sawtooth',
      bassWave: 'sawtooth',
      lead: concat(sansIntroRiff, sansIntroRiff, megaloLeadHigh, megaloChorusLead, megaloBridgeLead),
      harmony: concat(
        repeatArr([0], 64), // Solo intro!
        concat(megaloBar(50), megaloBar(48), megaloBar(47), megaloBar(46)), // Harmony enters!
        megaloLeadHigh.map((n) => (n ? n - 12 : 0)),
        megaloChorusLead.map((n) => (n ? n - 5 : 0)), // Power fifth stack in chorus!
        megaloBridgeLead.map((n) => (n ? n - 12 : 0))
      ),
      bass: concat(
        repeatArr([0], 32), megalo4Bass.slice(32), // Bass enters halfway through intro!
        megalo4Bass,
        megalo4Bass,
        megalo4Bass,
        megalo4Bass
      ),
      chords: concat(
        repeatArr([null], 64),
        megalo4Chords,
        megalo4Chords,
        megalo4Chords,
        megalo4Chords
      ),
      kick: concat(
        dQuiet, dQuiet, dKick4, dKick4,
        repeatArr(dKick4, 4),
        repeatArr(dKick4, 4),
        repeatArr(dKickDrive, 4),
        dKick4, dQuiet, dKick4, dKickDrive
      ),
      snare: concat(
        dQuiet, dQuiet, dQuiet, dSnareRoll,
        repeatArr(dSnare4, 3), dSnareRoll,
        repeatArr(dSnare4, 3), dSnareRoll,
        repeatArr(dSnare4, 3), dSnareRoll,
        dQuiet, dSnare4, dSnare4, dSnareRoll
      ),
      hat: concat(
        dQuiet, dQuiet, dHat8, dHat8,
        repeatArr(dHat8, 4),
        repeatArr(dHat16, 4),
        repeatArr(dHat16, 4),
        repeatArr(dHat8, 3), dHat16
      ),
    };

    // TRACK 1: 256-step (16-bar, ~30s) FULL SEOUL NEON DRIFT EDM (Intro Arp -> Verse -> Build -> Drop -> Final Drop!)
    const edmArp = [
      72, 76, 79, 84, 79, 76, 72, 76, 74, 77, 81, 86, 81, 77, 74, 77,
      76, 79, 83, 88, 83, 79, 76, 79, 77, 81, 84, 88, 86, 84, 81, 79,
    ];
    const edmVerse = [
      72, 0, 76, 0, 79, 0, 76, 74, 72, 0, 74, 0, 76, 0, 0, 0,
      77, 0, 76, 0, 74, 0, 72, 0, 74, 76, 79, 0, 81, 0, 79, 0,
      84, 0, 83, 0, 79, 0, 76, 0, 77, 0, 79, 0, 81, 0, 0, 0,
      79, 0, 77, 0, 76, 0, 74, 0, 72, 74, 76, 79, 84, 0, 0, 0,
    ];
    const edmDrop = [
      84, 0, 84, 83, 79, 0, 76, 0, 79, 81, 84, 0, 86, 0, 84, 0,
      81, 0, 81, 79, 77, 0, 74, 0, 77, 79, 81, 0, 83, 0, 79, 0,
      84, 0, 88, 0, 86, 0, 84, 83, 81, 0, 79, 0, 76, 0, 79, 0,
      77, 79, 81, 83, 84, 0, 86, 0, 88, 0, 86, 84, 83, 0, 79, 0,
    ];
    const edm4Bass = [
      36, 48, 36, 48, 36, 48, 36, 48, 41, 53, 41, 53, 43, 55, 43, 55,
      45, 57, 45, 57, 41, 53, 41, 53, 43, 55, 43, 55, 43, 55, 47, 55,
      36, 48, 36, 48, 40, 52, 40, 52, 41, 53, 41, 53, 43, 55, 43, 55,
      45, 57, 45, 57, 43, 55, 41, 53, 43, 55, 43, 55, 47, 55, 43, 55,
    ];
    const edm4Chords = [
      [60, 64, 67], null, null, null, [60, 64, 67], null, null, null, [65, 69, 72], null, null, null, [67, 71, 74], null, null, null,
      [69, 72, 76], null, null, null, [65, 69, 72], null, null, null, [67, 71, 74], null, null, null, [67, 71, 74], null, null, null,
      [60, 64, 67], null, null, null, [64, 67, 71], null, null, null, [65, 69, 72], null, null, null, [67, 71, 74], null, null, null,
      [69, 72, 76], null, null, null, [65, 69, 72], null, null, null, [67, 71, 74], null, null, null, [67, 71, 74], null, null, null,
    ];
    const edmTrack = {
      id: 'seoul_edm',
      name: '🏎️🔥 서울 네온 드리프트 풀버전 (SEOUL DRIFT FULL)',
      bpm: 128,
      length: 256,
      leadWave: 'sawtooth',
      harmWave: 'triangle',
      bassWave: 'triangle',
      lead: concat(edmArp, edmArp, edmVerse, edmDrop, edmDrop),
      harmony: concat(
        repeatArr([0], 64),
        edmArp, edmArp,
        edmDrop.map((n) => (n ? n - 12 : 0)),
        edmArp, edmArp
      ),
      bass: concat(repeatArr([0], 32), edm4Bass.slice(32), edm4Bass, edm4Bass, edm4Bass),
      chords: concat(edm4Chords, edm4Chords, edm4Chords, edm4Chords),
      kick: concat(dQuiet, dKick4, dKick4, dKick4, repeatArr(dKick4, 4), repeatArr(dKick4, 4), repeatArr(dKickDrive, 4)),
      snare: concat(dQuiet, dQuiet, dSnare4, dSnareRoll, repeatArr(dSnare4, 3), dSnareRoll, repeatArr(dSnare4, 3), dSnareRoll, repeatArr(dSnare4, 3), dSnareRoll),
      hat: concat(repeatArr(dHat8, 4), repeatArr(dHat8, 4), repeatArr(dHat16, 4), repeatArr(dHat16, 4)),
    };

    // TRACK 2: 256-step (16-bar, ~27s) FULL SAMURAI KATANA HYPER ROCK (Japanese Pentatonic Intro -> Verse -> Heroic Chorus -> Solo!)
    const samVerse = [
      64, 0, 67, 69, 71, 0, 76, 0, 74, 71, 69, 0, 67, 64, 0, 0,
      64, 67, 71, 0, 76, 79, 76, 0, 74, 0, 71, 69, 71, 0, 0, 0,
      69, 0, 71, 74, 76, 0, 79, 0, 76, 74, 71, 0, 69, 67, 0, 0,
      64, 67, 69, 71, 74, 0, 76, 0, 79, 0, 76, 74, 71, 0, 0, 0,
    ];
    const samChorus = [
      76, 0, 76, 79, 83, 0, 81, 79, 76, 0, 74, 76, 79, 0, 76, 0,
      74, 0, 74, 76, 79, 0, 76, 74, 71, 0, 69, 71, 74, 0, 76, 0,
      83, 0, 83, 86, 88, 0, 86, 83, 81, 0, 79, 81, 83, 0, 79, 0,
      76, 79, 81, 83, 86, 0, 83, 81, 79, 76, 74, 71, 76, 0, 0, 0,
    ];
    const samSolo = [
      76, 79, 83, 86, 83, 79, 76, 74, 71, 74, 76, 79, 81, 79, 76, 74,
      76, 79, 83, 88, 86, 83, 79, 76, 74, 76, 79, 83, 81, 79, 76, 71,
      69, 71, 74, 76, 79, 76, 74, 71, 67, 69, 71, 74, 76, 74, 71, 67,
      64, 67, 71, 74, 76, 79, 81, 83, 86, 83, 81, 79, 76, 79, 83, 88,
    ];
    const sam4Bass = [
      40, 40, 0, 40, 43, 43, 0, 43, 45, 45, 0, 45, 47, 0, 43, 0,
      40, 40, 0, 40, 47, 47, 0, 47, 45, 45, 43, 43, 40, 0, 47, 0,
      45, 45, 0, 45, 43, 43, 0, 43, 40, 40, 0, 40, 38, 0, 43, 0,
      40, 40, 43, 43, 45, 45, 47, 47, 43, 43, 45, 45, 47, 0, 47, 0,
    ];
    const sam4Chords = [
      [52, 55, 59], null, null, null, null, null, null, null, [55, 59, 62], null, null, null, null, null, null, null,
      [57, 60, 64], null, null, null, null, null, null, null, [59, 62, 66], null, null, null, null, null, null, null,
      [57, 60, 64], null, null, null, null, null, null, null, [55, 59, 62], null, null, null, null, null, null, null,
      [52, 55, 59], null, null, null, null, null, null, null, [59, 62, 66], null, null, null, null, null, null, null,
    ];
    const samuraiTrack = {
      id: 'samurai_rock',
      name: '⚔️🌊 카타나 하이퍼 록 풀버전 (SAMURAI FULL SONG)',
      bpm: 142,
      length: 256,
      leadWave: 'sawtooth',
      harmWave: 'square',
      bassWave: 'sawtooth',
      lead: concat(samVerse, samChorus, samSolo, samChorus),
      harmony: concat(
        repeatArr([0], 64),
        samChorus.map((n) => (n ? n - 12 : 0)),
        samVerse.map((n) => (n ? n - 12 : 0)),
        samChorus.map((n) => (n ? n - 5 : 0))
      ),
      bass: concat(sam4Bass, sam4Bass, sam4Bass, sam4Bass),
      chords: concat(sam4Chords, sam4Chords, sam4Chords, sam4Chords),
      kick: concat(repeatArr(dKick4, 4), repeatArr(dKickDrive, 4), repeatArr(dKick4, 4), repeatArr(dKickDrive, 4)),
      snare: concat(repeatArr(dSnare4, 3), dSnareRoll, repeatArr(dSnare4, 3), dSnareRoll, repeatArr(dSnare4, 3), dSnareRoll, repeatArr(dSnare4, 3), dSnareRoll),
      hat: concat(repeatArr(dHat8, 4), repeatArr(dHat16, 4), repeatArr(dHat16, 4), repeatArr(dHat16, 4)),
    };

    // TRACK 3: 256-step (16-bar, ~41s) FULL CHILL MANSION LO-FI (Dreamy Rhodes Intro -> Verse A -> Verse B -> Jazz Chorus!)
    const lofiA = [
      76, 0, 0, 74, 72, 0, 71, 0, 69, 0, 0, 72, 74, 0, 0, 0,
      79, 0, 76, 0, 74, 0, 72, 0, 71, 0, 72, 74, 72, 0, 0, 0,
      76, 0, 79, 0, 81, 0, 79, 76, 74, 0, 72, 0, 74, 0, 0, 0,
      72, 0, 71, 0, 69, 0, 67, 0, 69, 0, 72, 0, 74, 0, 0, 0,
    ];
    const lofiB = [
      81, 0, 0, 79, 76, 0, 74, 0, 72, 0, 74, 76, 79, 0, 0, 0,
      83, 0, 81, 0, 79, 0, 76, 0, 74, 0, 76, 79, 76, 0, 0, 0,
      81, 0, 84, 0, 83, 0, 79, 0, 76, 0, 74, 0, 72, 0, 74, 0,
      76, 0, 74, 0, 72, 0, 71, 0, 72, 0, 0, 0, 0, 0, 0, 0,
    ];
    const lofi4Bass = [
      41, 0, 0, 0, 0, 0, 41, 0, 43, 0, 0, 0, 0, 0, 43, 0,
      40, 0, 0, 0, 0, 0, 40, 0, 45, 0, 0, 0, 43, 0, 0, 0,
      41, 0, 0, 0, 41, 0, 0, 0, 43, 0, 0, 0, 43, 0, 0, 0,
      40, 0, 0, 0, 45, 0, 0, 0, 38, 0, 0, 0, 43, 0, 0, 0,
    ];
    const lofi4Chords = [
      [53, 57, 60, 64], null, null, null, null, null, null, null, [55, 59, 62, 65], null, null, null, null, null, null, null,
      [52, 55, 59, 62], null, null, null, null, null, null, null, [57, 60, 64, 67], null, null, null, null, null, null, null,
      [53, 57, 60, 64], null, null, null, null, null, null, null, [55, 59, 62, 67], null, null, null, null, null, null, null,
      [52, 55, 59, 64], null, null, null, [57, 60, 64, 67], null, null, null, [50, 53, 57, 60], null, null, null, [55, 59, 62, 65], null, null, null,
    ];
    const lofiKick = [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0];
    const lofiSnare = [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0];
    const lofiTrack = {
      id: 'chill_mansion',
      name: '🌴✨ 101층 럭셔리 칠 라운지 풀버전 (CHILL LO-FI FULL)',
      bpm: 94,
      length: 256,
      leadWave: 'sine',
      harmWave: 'triangle',
      bassWave: 'sine',
      lead: concat(repeatArr([0], 32), lofiA.slice(32), lofiA, lofiB, lofiA),
      harmony: concat(repeatArr([0], 128), lofiB.map((n) => (n ? n - 12 : 0)), lofiA.map((n) => (n ? n - 12 : 0))),
      bass: concat(lofi4Bass, lofi4Bass, lofi4Bass, lofi4Bass),
      chords: concat(lofi4Chords, lofi4Chords, lofi4Chords, lofi4Chords),
      kick: concat(dQuiet, dQuiet, lofiKick, lofiKick, repeatArr(lofiKick, 12)),
      snare: concat(dQuiet, dQuiet, lofiSnare, lofiSnare, repeatArr(lofiSnare, 12)),
      hat: concat(dQuiet, dQuiet, repeatArr(dHat8, 14)),
    };

    this._fullTracksCache = [sansTrack, edmTrack, samuraiTrack, lofiTrack];
    return this._fullTracksCache;
  }

  /**
   * 🎹 Authentic Electronic Organ Drawbar Synthesizer (1x + 2x + 3x + 4x harmonics + crisp organ sustain!)
   */
  _playElectricOrganNote(freq, now, dur, vol, isBass = false) {
    const ctx = this.ctx;
    const noteGain = ctx.createGain();
    const attack = 0.008;
    const release = 0.045;
    const sustainEnd = Math.max(now + attack + 0.02, now + dur - release);

    // Classic electronic organ flat-sustain envelope (instant key-on, steady sustain, clean key-off!)
    noteGain.gain.setValueAtTime(0.0008, now);
    noteGain.gain.linearRampToValueAtTime(vol, now + attack);
    noteGain.gain.setValueAtTime(vol * 0.94, sustainEnd);
    noteGain.gain.exponentialRampToValueAtTime(0.0008, now + dur);

    // Warm organ lowpass tone cabinet
    const cabinet = ctx.createBiquadFilter();
    cabinet.type = 'lowpass';
    cabinet.frequency.setValueAtTime(isBass ? 620 : 3400, now);
    noteGain.connect(cabinet).connect(this.musicGain);

    // Hammond-style drawbar harmonic ratios & weights (16'/8'/5⅓'/4' organ pipes!)
    const drawbars = isBass
      ? [
          { mult: 1, w: 0.65, type: 'sine', detune: 0 },
          { mult: 2, w: 0.28, type: 'triangle', detune: 3 },
        ]
      : [
          { mult: 1, w: 0.48, type: 'sine', detune: 0 },
          { mult: 2, w: 0.28, type: 'sine', detune: 4 },
          { mult: 3, w: 0.16, type: 'sine', detune: -3 },
          { mult: 4, w: 0.09, type: 'sine', detune: 6 },
        ];

    for (let i = 0; i < drawbars.length; i++) {
      const db = drawbars[i];
      const osc = ctx.createOscillator();
      osc.type = db.type;
      osc.frequency.setValueAtTime(freq * db.mult, now);
      if (db.detune) osc.detune.setValueAtTime(db.detune, now);
      const dg = ctx.createGain();
      dg.gain.value = db.w;
      osc.connect(dg).connect(noteGain);
      osc.start(now);
      osc.stop(now + dur + 0.015);
    }
  }

  _playMusicStep(track) {
    if (!this.started || !this.ctx || !this.musicGain || this.muted) return;
    if (this.ctx.state === 'suspended') return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const stepDur = 60 / track.bpm / 4; // 16th note
    const len = track.length || track.lead.length;
    const s = this.musicStep % len;

    // 1. Punchy 808 Kick Drum
    if (track.kick[s]) {
      const kOsc = ctx.createOscillator();
      kOsc.type = 'sine';
      kOsc.frequency.setValueAtTime(145, now);
      kOsc.frequency.exponentialRampToValueAtTime(38, now + 0.11);
      const kG = ctx.createGain();
      kG.gain.setValueAtTime(0.48, now);
      kG.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      kOsc.connect(kG).connect(this.musicGain);
      kOsc.start(now);
      kOsc.stop(now + 0.15);
    }

    // 2. Crisp Snare Drum
    if (track.snare[s] && this.noiseBuffer) {
      const sn = ctx.createBufferSource();
      sn.buffer = this.noiseBuffer;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 1400;
      const snG = ctx.createGain();
      snG.gain.setValueAtTime(0.22, now);
      snG.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      sn.connect(hp).connect(snG).connect(this.musicGain);
      sn.start(now);
      sn.stop(now + 0.12);
    }

    // 3. Dynamic Section Hi-Hat
    if (track.hat && track.hat[s] && this.noiseBuffer) {
      const hh = ctx.createBufferSource();
      hh.buffer = this.noiseBuffer;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 6800;
      const hhG = ctx.createGain();
      hhG.gain.setValueAtTime(s % 2 === 0 ? 0.055 : 0.075, now);
      hhG.gain.exponentialRampToValueAtTime(0.001, now + 0.042);
      hh.connect(hp).connect(hhG).connect(this.musicGain);
      hh.start(now);
      hh.stop(now + 0.05);
    }

    // 4. 🎹 Electronic Organ Pedalboard Bass
    const bassMidi = track.bass[s];
    if (bassMidi) {
      this._playElectricOrganNote(this._midiToFreq(bassMidi), now, stepDur * 1.75, 0.28, true);
    }

    // 5. 🎹 Electronic Organ Upper-Manual Main Lead Melody
    const leadMidi = track.lead[s];
    if (leadMidi) {
      this._playElectricOrganNote(this._midiToFreq(leadMidi), now, stepDur * 1.6, 0.24, false);
    }

    // 6. 🎹 Electronic Organ Dual-Manual Harmony / Counter-Melody
    const harmMidi = track.harmony ? track.harmony[s] : 0;
    if (harmMidi) {
      this._playElectricOrganNote(this._midiToFreq(harmMidi), now, stepDur * 1.55, 0.125, false);
    }

    // 7. 🎹 Electronic Organ Sustained Swell Chords
    const chord = track.chords[s];
    if (chord) {
      chord.forEach((m) => {
        this._playElectricOrganNote(this._midiToFreq(m), now, stepDur * 6.4, 0.075, false);
      });
    }

    this.musicStep = (this.musicStep + 1) % len;
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    this.musicTrackIdx = -1;
    this.musicStep = 0;
  }

  cycleMusic() {
    this.init();
    if (this.muted) {
      this.muted = false;
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(0.72, this.ctx.currentTime, 0.04);
      }
    }
    const tracks = this.getMusicTracks();
    const nextIdx = this.musicTrackIdx >= tracks.length - 1 ? -1 : this.musicTrackIdx + 1;
    this.stopMusic();
    if (nextIdx === -1) {
      return null;
    }
    this.musicTrackIdx = nextIdx;
    this.musicStep = 0;
    const track = tracks[nextIdx];
    const stepMs = (60 / track.bpm / 4) * 1000;
    this._playMusicStep(track);
    this.musicTimer = setInterval(() => this._playMusicStep(track), stepMs);
    return track;
  }
}
