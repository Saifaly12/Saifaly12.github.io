import { AfterViewInit, Component, ElementRef, NgZone, OnDestroy, ViewChild, effect, inject } from '@angular/core';
import { ThemeService } from '../../core/theme.service';

interface Star { x: number; y: number; z: number; r: number; s: number; lime: boolean; }

/** One continuous drifting starfield behind the whole page, with scroll parallax. */
@Component({
  selector: 'app-stars',
  standalone: true,
  template: '<canvas #canvas class="fixed inset-0 w-full h-full z-0 pointer-events-none"></canvas>'
})
export class StarsComponent implements AfterViewInit, OnDestroy {
  @ViewChild('canvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;

  private readonly zone = inject(NgZone);
  private readonly theme = inject(ThemeService);
  private light = false;
  private ctx!: CanvasRenderingContext2D;
  private stars: Star[] = [];
  private w = 0;
  private h = 0;
  private t = 0;
  private parallax = 0;
  private raf: number | null = null;
  private visible = true;
  private readonly reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  private readonly onResize = () => { this.size(); this.draw(); };
  private readonly onScroll = () => { this.parallax = window.scrollY * 0.25; if (this.reduced) this.draw(); };
  private readonly onVisibility = () => {
    this.visible = !document.hidden;
    if (this.visible) this.start(); else this.stop();
  };

  constructor() {
    effect(() => {
      this.light = this.theme.theme() === 'light';
      if (this.ctx) this.draw();
    });
  }

  ngAfterViewInit(): void {
    this.light = this.theme.theme() === 'light';
    const canvas = this.canvasRef.nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    this.ctx = ctx;
    this.size();
    this.draw();
    this.start();
    window.addEventListener('resize', this.onResize);
    window.addEventListener('scroll', this.onScroll, { passive: true });
    document.addEventListener('visibilitychange', this.onVisibility);
  }

  ngOnDestroy(): void {
    this.stop();
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('scroll', this.onScroll);
    document.removeEventListener('visibilitychange', this.onVisibility);
  }

  private size(): void {
    const canvas = this.canvasRef.nativeElement;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.w = canvas.width = window.innerWidth * dpr;
    this.h = canvas.height = window.innerHeight * dpr;
    canvas.style.width = window.innerWidth + 'px';
    canvas.style.height = window.innerHeight + 'px';

    const count = Math.round(Math.min(190, Math.max(70, (window.innerWidth * window.innerHeight) / 9000)));
    this.stars = Array.from({ length: count }, () => ({
      x: Math.random() * this.w,
      y: Math.random() * this.h,
      z: Math.random() * 0.8 + 0.2,
      r: (Math.random() * 1.1 + 0.35) * dpr,
      s: Math.random() * 0.16 + 0.03,
      lime: Math.random() < 0.12
    }));
  }

  private draw(): void {
    const x = this.ctx;
    x.clearRect(0, 0, this.w, this.h);
    for (const s of this.stars) {
      const y = (s.y - this.parallax * s.z * 1.6 + this.t * s.s * s.z * 40) % this.h;
      const yy = (y + this.h) % this.h;
      const a = 0.25 + 0.55 * s.z;
      x.beginPath();
      x.fillStyle = this.light
        ? (s.lime ? `rgba(95,125,13,${a * 0.55})` : `rgba(18,21,15,${a * 0.45})`)
        : (s.lime ? `rgba(205,242,90,${a * 0.9})` : `rgba(238,242,230,${a})`);
      x.arc(s.x, yy, s.r, 0, 6.2832);
      x.fill();
    }
  }

  private start(): void {
    if (this.raf !== null || !this.visible || this.reduced) return;
    this.zone.runOutsideAngular(() => {
      const loop = () => { this.t += 0.016; this.draw(); this.raf = requestAnimationFrame(loop); };
      this.raf = requestAnimationFrame(loop);
    });
  }

  private stop(): void {
    if (this.raf !== null) { cancelAnimationFrame(this.raf); this.raf = null; }
  }
}
