import { Injectable, effect, signal } from '@angular/core';

export type Theme = 'dark' | 'light';
const STORE_KEY = 'saif-theme';

function storedTheme(): Theme {
  try {
    const v = localStorage.getItem(STORE_KEY);
    if (v === 'light' || v === 'dark') return v;
  } catch { /* storage blocked */ }
  return 'dark';
}

/** Dark is the default; the choice is remembered between visits. */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  readonly theme = signal<Theme>(storedTheme());

  constructor() {
    effect(() => {
      const t = this.theme();
      document.documentElement.dataset['theme'] = t;
      try { localStorage.setItem(STORE_KEY, t); } catch { /* ignore */ }
    });
  }

  toggle(): void {
    this.theme.set(this.theme() === 'dark' ? 'light' : 'dark');
  }
}
