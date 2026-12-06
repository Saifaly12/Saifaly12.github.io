import { Component, OnDestroy, effect, inject, signal } from '@angular/core';
import { AppStateService } from '../../core/app-state.service';
import { I18nService } from '../../core/i18n.service';
import { TERMINAL_LINES } from '../../core/i18n.data';

/** Hero: name, one line of positioning, and a terminal that types five lines. */
@Component({
  selector: 'app-hero',
  standalone: true,
  templateUrl: './hero.component.html',
  styleUrl: './hero.component.css'
})
export class HeroComponent implements OnDestroy {
  readonly i18n = inject(I18nService);
  private readonly state = inject(AppStateService);

  readonly typed = signal<string[][]>([]);
  private readonly timers: number[] = [];
  private started = false;
  private readonly reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor() {
    effect(() => {
      if (this.state.loaded()) this.type();
    });
  }

  ngOnDestroy(): void {
    this.timers.forEach((t) => window.clearTimeout(t));
  }

  private type(): void {
    if (this.started) return;
    this.started = true;

    if (this.reduced) { this.typed.set(TERMINAL_LINES); return; }

    let lineIndex = 0;
    let done: string[][] = [];

    const nextLine = () => {
      if (lineIndex >= TERMINAL_LINES.length) return;
      const [prompt, key, value] = TERMINAL_LINES[lineIndex];
      let charIndex = 0;

      const typeChar = () => {
        this.typed.set([...done, [prompt, key, value.slice(0, charIndex)]]);
        if (charIndex++ < value.length) {
          this.timers.push(window.setTimeout(typeChar, 16 + Math.random() * 22));
        } else {
          done = [...done, [prompt, key, value]];
          this.typed.set(done);
          lineIndex++;
          this.timers.push(window.setTimeout(nextLine, 190));
        }
      };
      typeChar();
    };
    nextLine();
  }
}
