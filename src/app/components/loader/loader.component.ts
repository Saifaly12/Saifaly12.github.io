import { Component, ElementRef, OnDestroy, ViewChild, inject, signal } from '@angular/core';
import { AppStateService } from '../../core/app-state.service';

/** the word the opening screen spells out, one block per letter */
const WORD = 'WELCOME';
/** ms between one block landing and the next */
const STEP = 110;
/** how long the meter takes to run from 0 to 100 */
const COUNT_MS = 1900;
/** the beat the finished word is held before the curtain lifts */
const HOLD_MS = 120;
/** curtain fade */
const EXIT_MS = 420;

/**
 * The opening screen: the word WELCOME spelled out in blocks.
 *
 * One block per letter drops into place, left to right, while a thin meter
 * fills from 000% to 100%. Nothing to click and no sound to unlock: the moment
 * the counter lands on 100 the blocks light up, the curtain fades and the
 * portfolio takes over with its own motion.
 *
 * Everything that moves runs on the compositor: the drops are one CSS keyframe
 * list per block and the meter is a single transform animation, so no frame
 * needs JavaScript or a change-detection pass. Only the readout digits are
 * written from a slow interval.
 */
@Component({
  selector: 'app-loader',
  standalone: true,
  template: `
    <div class="curtain" [class.clearing]="clearing()" [class.gone]="done()" aria-hidden="true">
      <div class="stage">
        <div class="word" dir="ltr">
          @for (ch of letters; track $index) {
            <span class="cell" [style.animation-delay.ms]="$index * step">
              <span class="tile" [class.lit]="complete()">
                <span class="glyph">{{ ch }}</span>
              </span>
            </span>
          }
        </div>

        <div class="meter" dir="ltr">
          <span class="track"><i></i></span>
          <span class="read"><b #readout>000%</b><em>{{ complete() ? 'ready' : 'building' }}</em></span>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }
    @font-face {
      font-family: 'Bricolage';
      src: url('/assets/fonts/bricolage-800.woff2') format('woff2');
      font-weight: 800;
      font-display: block;
    }

    .curtain {
      position: fixed;
      inset: 0;
      z-index: 50;
      display: grid;
      place-items: center;
      background: var(--bg);
      transition: opacity .4s ease, transform .5s cubic-bezier(.33, 0, .2, 1);
    }
    .curtain.clearing { opacity: 0; transform: scale(1.025); pointer-events: none; }
    .curtain.gone { display: none; }

    .stage {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: clamp(22px, 4.5vh, 36px);
      width: 100%;
      padding: 0 18px;
    }

    .word { display: flex; justify-content: center; gap: clamp(4px, .8vw, 9px); }

    .cell {
      display: block;
      opacity: 0;
      transform: translate3d(0, -28px, 0) rotate(-7deg) scale(.9);
      animation: land .62s cubic-bezier(.22, .68, .32, 1) forwards;
      will-change: transform, opacity;
      backface-visibility: hidden;
    }
    @keyframes land {
      0% { opacity: 0; transform: translate3d(0, -28px, 0) rotate(-7deg) scale(.9); }
      55% { opacity: 1; }
      78% { transform: translate3d(0, 3px, 0) rotate(0deg) scale(1.015); }
      100% { opacity: 1; transform: translate3d(0, 0, 0) rotate(0deg) scale(1); }
    }

    .tile {
      position: relative;
      display: grid;
      place-items: center;
      width: clamp(32px, 7.6vw, 64px);
      aspect-ratio: 1;
      border-radius: 7px;
      border: 1px solid rgba(var(--glow), .24);
      background: linear-gradient(180deg, #101309, #0a0c09);
      box-shadow: 0 5px 0 -1px rgba(var(--glow), .12), 0 16px 30px -20px #000, inset 0 1px 0 rgba(255, 255, 255, .05);
      transition: border-color .35s ease, box-shadow .35s ease;
    }
    .tile::after {
      content: '';
      position: absolute;
      left: 2px;
      right: 2px;
      bottom: -6px;
      height: 6px;
      border-radius: 0 0 7px 7px;
      background: linear-gradient(180deg, rgba(var(--glow), .22), rgba(var(--glow), .03));
      transition: background .35s ease;
    }
    .glyph {
      font-family: 'Bricolage', var(--sans);
      font-weight: 800;
      font-size: clamp(17px, 4.2vw, 33px);
      line-height: 1;
      color: var(--lime);
      transform: translateY(-1px);
    }
    .tile.lit {
      border-color: rgba(var(--glow), .58);
      box-shadow: 0 0 0 1px rgba(var(--glow), .16), 0 5px 0 -1px rgba(var(--glow), .18), 0 0 30px -8px rgba(var(--glow), .5);
    }
    .tile.lit::after { background: linear-gradient(180deg, rgba(var(--glow), .34), rgba(var(--glow), .06)); }

    html[data-theme="light"] .tile { background: linear-gradient(180deg, #ffffff, #eceee3); border-color: rgba(var(--glow), .3); }

    .meter { width: min(320px, 64vw); }
    .track { display: block; position: relative; height: 1px; background: var(--line); }
    .track i {
      position: absolute;
      left: 0;
      top: 0;
      bottom: 0;
      width: 100%;
      display: block;
      background: var(--lime);
      box-shadow: 0 0 12px rgba(var(--glow), .65);
      transform: scaleX(0);
      transform-origin: 0 50%;
      will-change: transform;
      animation: fill 1900ms cubic-bezier(.33, 1, .68, 1) forwards;
    }
    @keyframes fill {
      from { transform: scaleX(0); }
      to { transform: scaleX(1); }
    }

    .read {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      margin-top: 14px;
      font-family: var(--mono);
      font-size: 11px;
      letter-spacing: .14em;
      text-transform: uppercase;
      color: var(--muted);
    }
    .read b { color: var(--ink); font-weight: 500; letter-spacing: .1em; font-variant-numeric: tabular-nums; }

    @media (prefers-reduced-motion: reduce) {
      .cell { animation: none; opacity: 1; transform: none; }
      .track i { animation: none; transform: scaleX(1); }
      .curtain { transition: none; }
    }
  `]
})
export class LoaderComponent implements OnDestroy {
  readonly letters = WORD.split('');
  readonly step = STEP;
  readonly complete = signal(false);
  readonly clearing = signal(false);
  readonly done = signal(false);

  @ViewChild('readout', { static: true }) private readoutRef!: ElementRef<HTMLElement>;

  private readonly state = inject(AppStateService);
  private readonly timers: number[] = [];
  private ticker: number | null = null;
  private readonly reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor() {
    if (this.reduced) {
      this.complete.set(true);
      this.timers.push(window.setTimeout(() => this.finish(), 220));
      return;
    }
    this.timers.push(window.setTimeout(() => this.finish(), COUNT_MS + HOLD_MS + EXIT_MS));
    this.timers.push(window.setTimeout(() => this.clearing.set(true), COUNT_MS + HOLD_MS));
    this.timers.push(window.setTimeout(() => this.reveal(), COUNT_MS));
    this.count();
  }

  ngOnDestroy(): void {
    if (this.ticker !== null) window.clearInterval(this.ticker);
    this.timers.forEach(t => window.clearTimeout(t));
  }

  /**
   * The readout digits only. The bar itself is a CSS transform animation, so
   * this runs a handful of times a second and never touches layout.
   */
  private count(): void {
    const t0 = performance.now();
    this.ticker = window.setInterval(() => {
      const u = Math.min(1, (performance.now() - t0) / COUNT_MS);
      const e = 1 - Math.pow(1 - u, 3);
      const el = this.readoutRef?.nativeElement;
      if (el) el.textContent = String(Math.round(e * 100)).padStart(3, '0') + '%';
      if (u >= 1 && this.ticker !== null) {
        window.clearInterval(this.ticker);
        this.ticker = null;
      }
    }, 60);
  }

  private reveal(): void {
    this.complete.set(true);
  }

  private finish(): void {
    if (this.done()) return;
    this.done.set(true);
    this.state.markLoaded();
  }
}
