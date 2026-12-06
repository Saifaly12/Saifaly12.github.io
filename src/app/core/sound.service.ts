import { Injectable, signal } from '@angular/core';

const STORE_KEY = 'saif-sound';
const GREETING_KEY = 'saif-greeting';
const GREETING_FILES = ['assets/audio/greeting.m4a', 'assets/audio/greeting.mp3'];

/**
 * Mechanical, non-tonal interface sound: a gear tooth clicking as it turns and
 * a soft press thump. All filtered noise, so there is no pitch, melody or
 * musical interval anywhere in it.
 *
 * The one recorded sound is the spoken greeting the site owner chose, played
 * once when the loader finishes. It is not music and it is muted with
 * everything else.
 */
@Injectable({ providedIn: 'root' })
export class SoundService {
  readonly muted = signal(this.readStoredMuted());

  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private voice: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private lastTick = 0;
  private greetingBuffer: AudioBuffer | null = null;
  private greetingWanted = false;
  private greetingDone = this.readGreetingDone();

  private readStoredMuted(): boolean {
    try { return localStorage.getItem(STORE_KEY) === '0'; } catch { return false; }
  }

  /**
   * Unlocks audio. Called on every gesture, and also straight away by greet(),
   * because a browser that already trusts the page lets the context run.
   */
  init(): void {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
    } else {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return;

      this.ctx = new Ctor();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0;
      this.master.connect(this.ctx.destination);
      this.master.gain.linearRampToValueAtTime(this.muted() ? 0 : 0.5, this.ctx.currentTime + 1);

      // the greeting voice sits on its own level, so the tick's fade-in does not swallow it
      this.voice = this.ctx.createGain();
      this.voice.gain.value = this.muted() ? 0 : 0.9;
      this.voice.connect(this.ctx.destination);
    }
    // a greeting that was waiting for a gesture plays now
    if (this.greetingWanted && !this.greetingDone) this.playGreeting();
  }

  /**
   * The loader reached 99.5%: play the spoken greeting once per visit.
   * Browsers block audio before a gesture, so if the context is not running
   * yet it is held until `init()` runs from the first click, touch or key.
   */
  greet(): void {
    if (this.greetingDone) return;
    if (this.muted()) { this.finishGreeting(); return; }
    this.greetingWanted = true;
    // try straight away; if the browser holds the context suspended the clip is
    // already queued and starts the moment the first gesture resumes it
    this.init();
    if (this.ctx) this.playGreeting();
  }

  private playGreeting(): void {
    const ctx = this.ctx;
    if (this.greetingDone || !ctx) return;
    this.finishGreeting();
    void this.loadGreeting()
      .then(buffer => {
        if (!buffer || !this.voice || this.muted()) return;
        const src = ctx.createBufferSource();
        src.buffer = buffer;
        src.connect(this.voice);
        src.start();
      })
      .catch(() => { /* no greeting if the clip cannot be loaded */ });
  }

  private async loadGreeting(): Promise<AudioBuffer | null> {
    const ctx = this.ctx;
    if (!ctx) return null;
    if (this.greetingBuffer) return this.greetingBuffer;
    for (const file of GREETING_FILES) {
      try {
        const res = await fetch(file);
        if (!res.ok) continue;
        const buffer = await ctx.decodeAudioData(await res.arrayBuffer());
        this.greetingBuffer = buffer;
        return buffer;
      } catch { /* try the next format */ }
    }
    return null;
  }

  private finishGreeting(): void {
    this.greetingDone = true;
    this.greetingWanted = false;
    try { sessionStorage.setItem(GREETING_KEY, '1'); } catch { /* ignore */ }
  }

  private readGreetingDone(): boolean {
    try { return sessionStorage.getItem(GREETING_KEY) === '1'; } catch { return false; }
  }

  setMuted(muted: boolean): void {
    this.muted.set(muted);
    try { localStorage.setItem(STORE_KEY, muted ? '0' : '1'); } catch { /* ignore */ }
    if (this.ctx && this.master) {
      this.master.gain.setTargetAtTime(muted ? 0 : 0.5, this.ctx.currentTime, 0.05);
      this.voice?.gain.setTargetAtTime(muted ? 0 : 0.9, this.ctx.currentTime, 0.03);
    }
  }

  toggleMuted(): boolean {
    const next = !this.muted();
    this.setMuted(next);
    if (!next) { this.init(); this.click(); }
    return next;
  }

  /**
   * One gear tick. Called on scroll movement; the caller decides how often,
   * so a faster scroll produces a faster ratchet.
   */
  gear(strength = 1): void {
    if (!this.ctx || !this.master || this.muted()) return;
    const now = this.ctx.currentTime;
    if (now - this.lastTick < 0.028) return; // keeps a fast flick from turning into a buzz
    this.lastTick = now;
    this.tick(strength);
  }

  /**
   * Soft press sound for any click: a dull thump with a short paper-rustle
   * tail. Filtered noise only, nothing pitched.
   */
  click(): void {
    if (!this.ctx || !this.master || this.muted()) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const noise = this.noiseBuffer();

    const thump = ctx.createBufferSource();
    thump.buffer = noise;
    const low = ctx.createBiquadFilter();
    low.type = 'lowpass';
    low.frequency.value = 220 + Math.random() * 90;
    const thumpGain = ctx.createGain();
    thumpGain.gain.setValueAtTime(0, t);
    thumpGain.gain.linearRampToValueAtTime(0.2, t + 0.004);
    thumpGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
    thump.connect(low);
    low.connect(thumpGain);
    thumpGain.connect(this.master);
    thump.start(t);
    thump.stop(t + 0.12);

    const rustle = ctx.createBufferSource();
    rustle.buffer = noise;
    const high = ctx.createBiquadFilter();
    high.type = 'highpass';
    high.frequency.value = 2600 + Math.random() * 1400;
    const rustleGain = ctx.createGain();
    rustleGain.gain.setValueAtTime(0, t + 0.004);
    rustleGain.gain.linearRampToValueAtTime(0.055, t + 0.012);
    rustleGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
    rustle.connect(high);
    high.connect(rustleGain);
    rustleGain.connect(this.master);
    rustle.start(t + 0.004);
    rustle.stop(t + 0.1);
  }

  private tick(strength: number): void {
    if (!this.ctx || !this.master) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const noise = this.noiseBuffer();

    // body: the dull knock of a tooth engaging
    const body = ctx.createBufferSource();
    body.buffer = noise;
    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 300 + Math.random() * 140;
    const bodyGain = ctx.createGain();
    bodyGain.gain.setValueAtTime(0, t);
    bodyGain.gain.linearRampToValueAtTime(0.16 * strength, t + 0.002);
    bodyGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.038);
    body.connect(lowpass);
    lowpass.connect(bodyGain);
    bodyGain.connect(this.master);
    body.start(t);
    body.stop(t + 0.06);

    // tooth: the dry click on top, band-passed noise only
    const tooth = ctx.createBufferSource();
    tooth.buffer = noise;
    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.value = 2200 + Math.random() * 1500;
    bandpass.Q.value = 2.2 + Math.random() * 1.8;
    const toothGain = ctx.createGain();
    toothGain.gain.setValueAtTime(0, t);
    toothGain.gain.linearRampToValueAtTime(0.22 * strength, t + 0.0015);
    toothGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.028 + Math.random() * 0.02);
    tooth.connect(bandpass);
    bandpass.connect(toothGain);
    toothGain.connect(this.master);
    tooth.start(t);
    tooth.stop(t + 0.06);
  }

  private noiseBuffer(): AudioBuffer {
    if (this.noise) return this.noise;
    const ctx = this.ctx as AudioContext;
    const length = Math.floor(ctx.sampleRate * 0.08);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      // decaying noise, so every tick starts with a transient and dies fast
      data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 2;
    }
    this.noise = buffer;
    return buffer;
  }
}
