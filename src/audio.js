// Zero-dependency Web Audio API Roblox/Retro sound synthesizer

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  tone(freq, dur = 0.12, type = 'square', vol = 0.08, delay = 0, slideTo = null) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  plant() {
    this.tone(240, 0.08, 'triangle', 0.12, 0, 380);
    this.tone(360, 0.09, 'sine', 0.09, 0.06, 480);
  }

  water() {
    this.tone(520, 0.07, 'sine', 0.08, 0, 760);
    this.tone(680, 0.09, 'sine', 0.08, 0.06, 980);
    this.tone(860, 0.1, 'triangle', 0.07, 0.11, 1200);
  }

  harvest() {
    this.tone(523.25, 0.09, 'square', 0.07, 0);
    this.tone(659.25, 0.09, 'square', 0.07, 0.07);
    this.tone(783.99, 0.1, 'square', 0.07, 0.14);
    this.tone(1046.5, 0.18, 'triangle', 0.1, 0.21);
  }

  buy() {
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((n, i) => this.tone(n, 0.12, 'triangle', 0.1, i * 0.07));
  }

  jump() {
    this.tone(220, 0.13, 'sine', 0.08, 0, 520);
  }

  vault() {
    this.tone(587, 0.08, 'triangle', 0.1, 0, 880);
    this.tone(880, 0.14, 'triangle', 0.1, 0.07, 1175);
  }

  oof() {
    this.tone(310, 0.16, 'sawtooth', 0.11, 0, 115);
    this.tone(185, 0.22, 'triangle', 0.12, 0.05, 88);
  }

  mowerHit() {
    this.tone(110, 0.18, 'sawtooth', 0.13, 0, 65);
    this.oof();
  }

  death() {
    const notes = [330, 293, 247, 185, 110];
    notes.forEach((n, i) => this.tone(n, 0.22, 'sawtooth', 0.1, i * 0.14, n * 0.85));
  }

  heal() {
    this.tone(523, 0.09, 'sine', 0.09, 0);
    this.tone(659, 0.1, 'sine', 0.09, 0.08);
    this.tone(784, 0.16, 'sine', 0.1, 0.16);
  }

  levelUp() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, i) => this.tone(n, 0.14, 'triangle', 0.11, i * 0.075));
  }

  podcastGod() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98, 2093];
    notes.forEach((n, i) => this.tone(n, 0.22, 'triangle', 0.12, i * 0.08));
  }

  gavel() {
    this.tone(150, 0.09, 'sawtooth', 0.14, 0, 60);
    this.tone(140, 0.1, 'sawtooth', 0.14, 0.12, 55);
    this.tone(660, 0.15, 'triangle', 0.09, 0.24, 880);
  }

  rewind() {
    for (let i = 0; i < 6; i++) {
      this.tone(900 - i * 95, 0.06, 'sawtooth', 0.06, i * 0.045, 420);
    }
  }

  alarm() {
    this.tone(620, 0.12, 'square', 0.07, 0);
    this.tone(440, 0.14, 'square', 0.07, 0.14);
  }

  earringCurse() {
    this.tone(392, 0.2, 'sawtooth', 0.08, 0, 370);
    this.tone(349, 0.2, 'sawtooth', 0.08, 0.2, 330);
    this.tone(311, 0.35, 'sawtooth', 0.09, 0.4, 240);
  }

  gummy() {
    // Mellow dreamy major-7th chill chord for Earlybird 2.5mg THC mode
    const notes = [261.63, 329.63, 392.0, 493.88, 587.33];
    notes.forEach((n, i) => this.tone(n, 0.32, 'sine', 0.08, i * 0.065, n * 1.03));
  }

  lightning() {
    // Sharp electric zap + deep rolling thunder crack!
    this.tone(1400, 0.07, 'sawtooth', 0.14, 0, 180);
    this.tone(920, 0.09, 'square', 0.11, 0.04, 110);
    this.tone(130, 0.34, 'sawtooth', 0.15, 0.08, 42);
    this.tone(88, 0.42, 'triangle', 0.16, 0.14, 34);
  }

  milkHorn() {
    // Cheerful retro two-tone milk truck "honk-honk!"
    this.tone(392, 0.13, 'triangle', 0.12, 0);
    this.tone(493.88, 0.13, 'triangle', 0.1, 0);
    this.tone(392, 0.18, 'triangle', 0.12, 0.18);
    this.tone(493.88, 0.18, 'triangle', 0.1, 0.18);
  }

  drop(id) {
    if (id === 'nopuppet') {
      this.tone(330, 0.1, 'square', 0.08, 0);
      this.tone(330, 0.1, 'square', 0.08, 0.12);
      this.tone(494, 0.22, 'square', 0.09, 0.24);
    } else if (id === 'badbit') {
      this.tone(240, 0.22, 'sawtooth', 0.09, 0, 160);
      this.tone(175, 0.28, 'sawtooth', 0.09, 0.2, 110);
    } else if (id === 'donthug') {
      this.tone(440, 0.1, 'triangle', 0.1, 0);
      this.tone(330, 0.14, 'triangle', 0.1, 0.12);
    } else if (id === 'cottonbowl') {
      this.tone(220, 0.14, 'square', 0.09, 0);
      this.tone(165, 0.3, 'sawtooth', 0.1, 0.14, 130);
    } else if (id === 'curse') {
      this.tone(196, 0.09, 'sawtooth', 0.1, 0, 260);
      this.tone(392, 0.18, 'square', 0.09, 0.1, 520);
    } else if (id === 'gummy') {
      this.gummy();
    } else {
      this.harvest();
    }
  }
}

export const sfx = new SoundEngine();
