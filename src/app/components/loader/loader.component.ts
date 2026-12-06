import { AfterViewInit, Component, ElementRef, NgZone, OnDestroy, ViewChild, computed, inject, signal } from '@angular/core';
import { AppStateService } from '../../core/app-state.service';
import { I18nService } from '../../core/i18n.service';
import { SoundService } from '../../core/sound.service';

interface LetterWindow { x0: number; x1: number; }

/**
 * The approved loader: "Saif Ali" in Allura, written left to right while the
 * circular progress ring and its percentage climb to 100%.
 *
 * The signature is painted once into an offscreen canvas, then each frame
 * copies the slice left of the moving pen tip onto the visible canvas. That
 * keeps the reveal progressive and cheap, and it is driven by elapsed time so
 * a slow machine still sees every letter.
 */
@Component({
  selector: 'app-loader',
  standalone: true,
  templateUrl: './loader.component.html',
  styleUrl: './loader.component.css'
})
export class LoaderComponent implements AfterViewInit, OnDestroy {
  @ViewChild('sig', { static: true }) sigRef!: ElementRef<HTMLCanvasElement>;

  readonly i18n = inject(I18nService);
  private readonly state = inject(AppStateService);
  private readonly sound = inject(SoundService);
  private readonly zone = inject(NgZone);
  private greeted = false;

  readonly pct = signal('0%');
  readonly barWidth = signal(0);
  readonly done = signal(false);
  /** circumference of the ring's r=46 circle; the arc is drawn by shortening the dash */
  private static readonly RING_C = 2 * Math.PI * 46;
  readonly ringOffset = computed(() => {
    const c = LoaderComponent.RING_C;
    return c - (c * this.barWidth()) / 100;
  });
  protected readonly Math = Math;

  private readonly name = ['Saif', 'Ali'];
  private ctx!: CanvasRenderingContext2D;
  private full: HTMLCanvasElement | null = null;
  private letters: LetterWindow[] = [];
  private dpr = 1;
  private devW = 0;
  private devH = 0;
  private cssW = 0;
  private raf: number | null = null;
  private timer: number | null = null;
  private readonly reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  private lime = '#cdf25a';

  ngAfterViewInit(): void {
    const canvas = this.sigRef.nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) { this.finish(); return; }
    this.ctx = ctx;
    this.lime = getComputedStyle(document.documentElement).getPropertyValue('--lime').trim() || '#cdf25a';

    const fonts = (document as Document & { fonts?: FontFaceSet }).fonts;
    const start = () => { this.prepare(); this.run(); };
    if (fonts) { void fonts.ready.then(start).catch(start); } else { start(); }
  }

  ngOnDestroy(): void {
    if (this.raf !== null) cancelAnimationFrame(this.raf);
    if (this.timer !== null) window.clearTimeout(this.timer);
  }

  /** Lay the signature out once and paint it into an offscreen canvas. */
  private prepare(): void {
    const canvas = this.sigRef.nativeElement;
    const probe = this.ctx;

    const target = Math.max(210, Math.min(window.innerWidth * 0.29, 430));
    this.dpr = Math.min(2, window.devicePixelRatio || 1);

    let size = 200;
    probe.font = `${size}px Allura`;
    const w1 = probe.measureText(this.name[0]).width;
    const w2 = probe.measureText(this.name[1]).width;
    size = size * (target / (w1 + w2 + size * 0.2));

    probe.font = `${size}px Allura`;
    const a1 = probe.measureText(this.name[0]).width;
    const a2 = probe.measureText(this.name[1]).width;
    const g = size * 0.2;
    const totalWidth = a1 + a2 + g;

    const m = probe.measureText('Saif Ali');
    const asc = m.actualBoundingBoxAscent || size * 0.7;
    const desc = m.actualBoundingBoxDescent || size * 0.2;
    const pad = Math.ceil(size * 0.35);
    const cssW = Math.ceil(totalWidth + pad * 2);
    const cssH = Math.ceil(asc + desc + pad * 2);

    this.cssW = cssW;
    this.devW = Math.ceil(cssW * this.dpr);
    this.devH = Math.ceil(cssH * this.dpr);

    canvas.width = this.devW;
    canvas.height = this.devH;
    canvas.style.width = cssW + 'px';
    canvas.style.height = cssH + 'px';

    const off = document.createElement('canvas');
    off.width = this.devW;
    off.height = this.devH;
    const oc = off.getContext('2d');
    if (!oc) { this.finish(); return; }

    // draw in CSS pixels, scaled up for the device pixel ratio
    oc.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    oc.font = `${size}px Allura`;
    oc.textBaseline = 'alphabetic';
    oc.textAlign = 'left';
    oc.fillStyle = this.lime;
    oc.shadowColor = this.lime;
    oc.shadowBlur = size * 0.06;
    oc.fillText(this.name[0], pad, pad + asc);
    oc.fillText(this.name[1], pad + a1 + g, pad + asc);
    oc.shadowBlur = 0;
    oc.fillText(this.name[0], pad, pad + asc);
    oc.fillText(this.name[1], pad + a1 + g, pad + asc);
    this.full = off;

    // the pen tip crosses one letter at a time
    this.letters = [];
    let cx = pad;
    [this.name[0], this.name[1]].forEach((word, wi) => {
      for (let i = 0; i < word.length; i++) {
        const a = oc.measureText(word.slice(0, i)).width;
        const b = oc.measureText(word.slice(0, i + 1)).width;
        this.letters.push({ x0: cx + a, x1: cx + b });
      }
      cx += wi === 0 ? a1 + g : a2;
    });

    const last = this.letters[this.letters.length - 1];
    if (!last || last.x1 <= pad + 1) {
      // safety net: even slices so the reveal is never all-or-nothing
      this.letters = Array.from({ length: 8 }, (_, i) => ({
        x0: pad + (totalWidth * i) / 8,
        x1: pad + (totalWidth * (i + 1)) / 8
      }));
    }
  }

  /** Copy the signature up to the current pen position. */
  private draw(p: number): void {
    const ctx = this.ctx;
    const full = this.full;
    if (!full) return;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.devW, this.devH);
    if (p <= 0) return;

    const H = this.devH;
    if (p >= 1) { ctx.drawImage(full, 0, 0); return; }

    const n = this.letters.length;
    let front = this.letters[0].x0;
    for (let i = 0; i < n; i++) {
      const L = this.letters[i];
      const f = Math.min(1, Math.max(0, p * n - i));
      if (f <= 0) break;
      front = L.x0 + (L.x1 - L.x0) * f;
    }

    const tip = Math.min(this.devW, Math.max(0, front * this.dpr));
    const soft = 5 * this.dpr; // just enough to soften the cut, no ghost of the next letters
    const solid = Math.max(0, tip - soft);

    if (solid > 0) ctx.drawImage(full, 0, 0, solid, H, 0, 0, solid, H);

    // a short feathered band at the pen tip, so the edge is not a hard cut
    const band = Math.max(0, tip - solid);
    const steps = 3;
    for (let k = 0; k < steps && band > 0; k++) {
      const sx = solid + (band * k) / steps;
      const sw = band / steps;
      ctx.globalAlpha = 1 - (k + 0.5) / steps;
      ctx.drawImage(full, sx, 0, sw, H, sx, 0, sw, H);
    }
    ctx.globalAlpha = 1;
  }

  private run(): void {
    const duration = this.reduced ? 400 : 2400;
    const hold = this.reduced ? 200 : 460;
    const t0 = performance.now();

    const step = (now: number) => {
      const u = Math.min(1, Math.max(0, (now - t0) / duration));
      // near-linear, with a soft start and stop: even pen speed in the middle
      const e = 0.12 * u + 0.88 * (u * u * (3 - 2 * u));
      this.draw(e);
      // the greeting belongs to the end of the loader and fires exactly once
      if (!this.greeted && u >= 1) { this.greeted = true; this.sound.greet(); }
      this.zone.run(() => {
        this.barWidth.set(e * 100);
        this.pct.set(Math.round(e * 100) + '%');
      });
      if (u < 1) {
        this.raf = requestAnimationFrame(step);
      } else {
        this.zone.run(() => {
          this.barWidth.set(100);
          this.pct.set('100%');
        });
        this.timer = window.setTimeout(() => this.finish(), hold);
      }
    };
    this.raf = requestAnimationFrame(step);
  }

  private finish(): void {
    this.done.set(true);
    this.state.markLoaded();
  }
}
