import { Component, HostListener, effect, inject, signal } from '@angular/core';
import { AppStateService } from './core/app-state.service';
import { I18nService } from './core/i18n.service';
import { SoundService } from './core/sound.service';
import { StarsComponent } from './components/stars/stars.component';
import { LoaderComponent } from './components/loader/loader.component';
import { CvCardComponent } from './components/cv-card/cv-card.component';
import { HeaderComponent } from './components/header/header.component';
import { HeroComponent } from './components/hero/hero.component';
import { AboutComponent } from './components/about/about.component';
import { WorkComponent } from './components/work/work.component';
import { ContactComponent } from './components/contact/contact.component';
import { FooterComponent } from './components/footer/footer.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    StarsComponent, LoaderComponent, HeaderComponent,
    HeroComponent, AboutComponent, CvCardComponent, WorkComponent, ContactComponent, FooterComponent
  ],
  templateUrl: './app.component.html'
})
export class AppComponent {
  private readonly state = inject(AppStateService);
  readonly i18n = inject(I18nService);
  readonly sound = inject(SoundService);
  readonly progress = signal(0);

  private lastScrollY = window.scrollY;
  private tickAccumulator = 0;

  constructor() {
    effect(() => {
      document.body.classList.toggle('locked', !this.state.loaded());
    });
    queueMicrotask(() => this.updateProgress());

    // one soft press sound for every click anywhere, after the first gesture
    document.addEventListener('pointerdown', (event) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest('#sound-toggle')) return; // the toggle plays its own
      this.sound.init();
      this.sound.click();
    }, { passive: true });

    // a keypress unlocks sound too
    document.addEventListener('keydown', () => this.sound.init(), { passive: true });

    // touch, click and wheel unlock the audio context on browsers that send no
    // pointerdown (older mobile Safari) and on trackpad scrolling
    for (const evt of ['touchstart', 'click', 'wheel'] as const) {
      document.addEventListener(evt, () => this.sound.init(), { passive: true });
    }
  }

  @HostListener('window:scroll')
  updateProgress(): void {
    this.gearTick();
    const max = document.documentElement.scrollHeight - window.innerHeight;
    this.progress.set(max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0);
  }

  @HostListener('window:resize')
  onResize(): void {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    this.progress.set(max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0);
  }

  /** A gear tooth per ~26px of travel: faster scroll, faster ratchet, same volume. */
  private gearTick(): void {
    const y = window.scrollY;
    const delta = Math.abs(y - this.lastScrollY);
    this.lastScrollY = y;
    if (delta === 0) return;
    this.tickAccumulator += delta;
    if (this.tickAccumulator > 26) {
      this.tickAccumulator = 0;
      this.sound.gear(0.55);
    }
  }
}
