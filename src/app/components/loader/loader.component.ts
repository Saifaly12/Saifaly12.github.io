import { Component, ElementRef, NgZone, OnDestroy, ViewChild, inject, signal } from '@angular/core';
import { AppStateService } from '../../core/app-state.service';
import { SoundService } from '../../core/sound.service';

/** One smoke puff or spark thrown out from the pad. */
interface Puff {
  dx: number;
  dy: number;
  s0: number;
  s1: number;
  dur: number;
  delay: number;
  op: number;
  size: number;
  ring: boolean;
  spark: boolean;
}

/** click -> the portfolio starts opening */
const OPEN_AT = 1330;
/** the rocket's flight, click to clear of the top edge */
const FLIGHT = 1300;
/** where the ignition beat ends and the climb begins, as a fraction of FLIGHT */
const IGNITION = 0.18;

/**
 * The opening screen: a wireframe rocket in the middle of the page, faint orbit
 * rings turning behind it, the arming bar with its percentage, and one line
 * under it asking for the click.
 *
 * That click is the gesture a browser requires before a page may play sound, so
 * it unlocks the audio and starts the spoken greeting. The engine lights, the
 * pad shakes and throws smoke, then the rocket stretches and climbs straight up
 * and out through the top of the screen while the portfolio opens behind it.
 *
 * The flight is one Web Animations keyframe list sampled from an accelerating
 * path, so the exit reads as a launch rather than a jump cut. Everything else
 * (plume, blast, trail, rings) runs on its own animation on the same clock.
 */
@Component({
  selector: 'app-loader',
  standalone: true,
  templateUrl: './loader.component.html'
})
export class LoaderComponent implements OnDestroy {
  @ViewChild('rocket', { static: true }) rocketRef!: ElementRef<HTMLButtonElement>;
  @ViewChild('stage', { static: true }) stageRef!: ElementRef<HTMLElement>;

  private readonly state = inject(AppStateService);
  private readonly sound = inject(SoundService);
  private readonly zone = inject(NgZone);

  readonly done = signal(false);
  readonly launching = signal(false);
  readonly burning = signal(false);
  readonly pct = signal('000%');
  readonly barWidth = signal(0);
  readonly status = signal('awaiting launch');
  readonly clearing = signal(false);
  readonly puffs = makePuffs();

  private running: Animation[] = [];
  private raf: number | null = null;
  private timers: number[] = [];
  private readonly reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor() {
    this.arm();
  }

  ngOnDestroy(): void {
    this.running.forEach(a => a.cancel());
    this.running = [];
    if (this.raf !== null) cancelAnimationFrame(this.raf);
    this.timers.forEach(t => window.clearTimeout(t));
  }

  /** The click is the user gesture: it unlocks the sound and sends the rocket off. */
  launch(): void {
    if (this.launching()) return;
    this.launching.set(true);
    this.burning.set(true);
    this.status.set('launching');

    this.sound.init();
    this.sound.greet();

    if (this.raf !== null) { cancelAnimationFrame(this.raf); this.raf = null; }
    this.zone.run(() => { this.pct.set('100%'); this.barWidth.set(100); });

    if (this.reduced) {
      this.timers.push(window.setTimeout(() => this.finish(), 260));
      return;
    }

    this.ignite();

    // the bar and the status line clear away before the plate fades, so the
    // black screen is empty by the time the portfolio shows through it
    this.timers.push(window.setTimeout(() => this.zone.run(() => this.clearing.set(true)), 720));
    this.timers.push(window.setTimeout(() => this.finish(), OPEN_AT));
  }

  /** Everything that happens at the pad: plume, flash, shake, smoke, rings, trail. */
  private ignite(): void {
    const stage = this.stageRef.nativeElement;
    const q = <T extends Element>(sel: string) => stage.querySelector<T>(sel);

    // the pad shakes under the blast and settles
    this.keep(stage.animate([
      { transform: 'translate3d(0,0,0)' },
      { transform: 'translate3d(-2.6px,1px,0)' },
      { transform: 'translate3d(2.6px,-1px,0)' },
      { transform: 'translate3d(-2.1px,0.6px,0)' },
      { transform: 'translate3d(2px,-0.6px,0)' },
      { transform: 'translate3d(-1.3px,0.4px,0)' },
      { transform: 'translate3d(0.9px,0,0)' },
      { transform: 'translate3d(0,0,0)' }
    ], { duration: 440, easing: 'linear' }));

    // a soft burst of light behind the rocket at ignition
    const flash = q('.flash');
    if (flash) this.keep(flash.animate([
      { offset: 0, opacity: 0, transform: 'translate(-50%,-50%) scale(.55)' },
      { offset: 0.1, opacity: 0.9, transform: 'translate(-50%,-50%) scale(1.02)' },
      { offset: 0.34, opacity: 0.4, transform: 'translate(-50%,-50%) scale(1.26)' },
      { offset: 1, opacity: 0, transform: 'translate(-50%,-50%) scale(1.5)' }
    ], { duration: 900, easing: 'cubic-bezier(.2,.7,.3,1)' }));

    // the pressure wave that leaves the pad with the first blast
    const shock = q('.shock');
    if (shock) this.keep(shock.animate([
      { offset: 0, opacity: 0, transform: 'translate(-50%,-50%) scale(.25)' },
      { offset: 0.14, opacity: 0.32, transform: 'translate(-50%,-50%) scale(.8)' },
      { offset: 0.6, opacity: 0.12, transform: 'translate(-50%,-50%) scale(1.7)' },
      { offset: 1, opacity: 0, transform: 'translate(-50%,-50%) scale(2.4)' }
    ], { duration: 780, easing: 'cubic-bezier(.15,.7,.3,1)' }));

    // the exhaust plume lengthens and flickers, then cuts back as it climbs
    const plume = q('.plume');
    if (plume) this.keep(plume.animate(this.plumeFrames(), { duration: FLIGHT, easing: 'linear', fill: 'forwards' }));

    // the streak behind the nozzle grows with the speed
    const trail = q('.trail');
    if (trail) this.keep(trail.animate([
      { offset: 0, transform: 'scaleY(.05)', opacity: 0 },
      { offset: 0.12, transform: 'scaleY(.18)', opacity: 0.14 },
      { offset: 0.34, transform: 'scaleY(.6)', opacity: 0.45 },
      { offset: 0.62, transform: 'scaleY(1)', opacity: 0.7 },
      { offset: 0.86, transform: 'scaleY(1.06)', opacity: 0.3 },
      { offset: 1, transform: 'scaleY(1.1)', opacity: 0 }
    ], { duration: FLIGHT, easing: 'linear', fill: 'forwards' }));

    // the orbit rings take the blast and fade out behind the climb
    const rings = q('.rocket-rings');
    if (rings) this.keep(rings.animate([
      { offset: 0, transform: 'scale(1)', opacity: 1 },
      { offset: 0.08, transform: 'scale(1.16)', opacity: 1 },
      { offset: 0.28, transform: 'scale(1.09)', opacity: 0.88 },
      { offset: 0.7, transform: 'scale(.95)', opacity: 0.45 },
      { offset: 1, transform: 'scale(.84)', opacity: 0 }
    ], { duration: FLIGHT, easing: 'cubic-bezier(.2,.6,.3,1)', fill: 'forwards' }));

    // smoke and sparks pushed down and out from the pad, each on its own clock
    const puffs = Array.from(stage.querySelectorAll<HTMLElement>('.puff'));
    puffs.forEach((el, i) => {
      const p = this.puffs[i];
      if (!p) return;
      this.keep(el.animate([
        { offset: 0, transform: 'translate3d(0,0,0) scale(.45)', opacity: 0 },
        { offset: 0.16, transform: `translate3d(${(p.dx * 0.3).toFixed(1)}px,${(p.dy * 0.18).toFixed(1)}px,0) scale(${(p.s0 * 1.25).toFixed(2)})`, opacity: p.op },
        { offset: 1, transform: `translate3d(${p.dx.toFixed(1)}px,${p.dy.toFixed(1)}px,0) scale(${p.s1.toFixed(2)})`, opacity: 0 }
      ], { duration: p.dur, delay: p.delay, easing: 'cubic-bezier(.16,.62,.32,1)' }));
    });

    this.keep(this.rocketRef.nativeElement.animate(this.flightPath(), {
      duration: FLIGHT,
      easing: 'linear',
      fill: 'forwards'
    }));
  }

  /** The arming count: a short climb to 100% while the rocket waits for the click. */
  private arm(): void {
    const duration = this.reduced ? 300 : 1500;
    const t0 = performance.now();
    const step = (now: number) => {
      const u = Math.min(1, Math.max(0, (now - t0) / duration));
      const e = 1 - Math.pow(1 - u, 3);
      this.zone.run(() => {
        this.barWidth.set(e * 100);
        this.pct.set(String(Math.round(e * 100)).padStart(3, '0') + '%');
      });
      if (u < 1) this.raf = requestAnimationFrame(step);
      else this.raf = null;
    };
    this.raf = requestAnimationFrame(step);
  }

  private finish(): void {
    if (this.done()) return;
    this.zone.run(() => {
      this.done.set(true);
      this.state.markLoaded();
    });
  }

  /**
   * The plume lights, holds at full length through the ignition beat, then
   * shortens and cuts as the rocket pulls away. The flicker is a small
   * alternating stretch on the same envelope.
   */
  private plumeFrames(): Keyframe[] {
    const env = (t: number): number => {
      if (t < 0.06) return t / 0.06;
      if (t < 0.42) return 1;
      if (t < 0.78) return 1 - ((t - 0.42) / 0.36) * 0.55;
      return 0.45 * (1 - (t - 0.78) / 0.22);
    };
    const frames: Keyframe[] = [];
    const n = 52;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const e = Math.max(0, env(t));
      const flick = t < 0.55 ? 1 + 0.15 * Math.sin(i * 2.7) : 1;
      const opacity = t < 0.03 ? 0 : t < 0.07 ? 1 : t > 0.84 ? Math.max(0, 1 - (t - 0.84) / 0.16) : 1;
      frames.push({
        offset: t,
        transform: `scaleY(${(e * flick).toFixed(3)})`,
        opacity: Number(opacity.toFixed(3))
      });
    }
    return frames;
  }

  /**
   * A short tremble and a crouch on the pad, then a straight climb out of the
   * top: the path hangs for a moment and then accelerates away, and the rocket
   * stretches along its axis as the speed comes up.
   */
  private flightPath(): Keyframe[] {
    const box = this.rocketRef.nativeElement.getBoundingClientRect();
    const cy = box.top + box.height / 2;
    // far enough up that the whole rocket has cleared the top edge
    const outY = -(cy + box.height / 2 + 56);

    const frames: Keyframe[] = [
      { offset: 0, transform: 'translate3d(0,0,0) rotate(0deg) scale(1,1)', easing: 'ease-in-out' },
      { offset: 0.05, transform: 'translate3d(-1.6px,0.6px,0) rotate(-1.1deg) scale(1,1)', easing: 'ease-in-out' },
      { offset: 0.1, transform: 'translate3d(1.6px,-0.4px,0) rotate(1.1deg) scale(1,1)', easing: 'ease-in-out' },
      { offset: 0.15, transform: 'translate3d(-1px,0.4px,0) rotate(-0.6deg) scale(1,1)', easing: 'ease-in-out' },
      { offset: IGNITION, transform: 'translate3d(0,1.5px,0) rotate(0deg) scale(1.02,.965)', easing: 'linear' }
    ];

    const steps = 34;
    for (let i = 1; i <= steps; i++) {
      const u = i / steps;
      const y = outY * Math.pow(u, 2.3);
      const st = Math.sin(Math.PI * Math.min(1, u * 1.05));
      frames.push({
        offset: IGNITION + (1 - IGNITION) * u,
        transform: `translate3d(0,${y.toFixed(2)}px,0) rotate(0deg) scale(${(1 - 0.06 * st).toFixed(3)},${(1 + 0.16 * st).toFixed(3)})`,
        easing: 'linear'
      });
    }
    return frames;
  }

  private keep(a: Animation): void {
    this.running.push(a);
    a.onfinish = () => { this.running = this.running.filter(x => x !== a); };
  }
}

/**
 * The blast: smoke rings thrown down and out from the pad, plus a few sparks.
 * Seeded so the shape of the burst is the same every time the page opens.
 */
function makePuffs(): Puff[] {
  let seed = 20240607;
  const rnd = (): number => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed / 0x7fffffff;
  };
  const out: Puff[] = [];
  for (let i = 0; i < 20; i++) {
    const spark = i % 5 === 2;
    const dir = rnd() < 0.5 ? -1 : 1;
    out.push({
      dx: dir * (16 + rnd() * 96),
      dy: 26 + rnd() * 78,
      s0: spark ? 0.6 : 0.5,
      s1: spark ? 1.1 : 2.3 + rnd() * 1.7,
      dur: spark ? 520 + rnd() * 260 : 780 + rnd() * 430,
      delay: Math.round(rnd() * 240),
      op: spark ? 0.8 : 0.26 + rnd() * 0.16,
      size: spark ? 3 : 7 + Math.round(rnd() * 9),
      ring: !spark && i % 3 === 1,
      spark
    });
  }
  return out;
}
