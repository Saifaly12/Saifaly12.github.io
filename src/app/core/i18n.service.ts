import { Injectable, computed, effect, signal } from '@angular/core';
import { DICT, Dict, Lang } from './i18n.data';

const STORE_KEY = 'saif-lang';

function storedLang(): Lang {
  try {
    const v = localStorage.getItem(STORE_KEY);
    if (v === 'ar' || v === 'en') return v;
  } catch { /* storage blocked */ }
  return 'en';
}

@Injectable({ providedIn: 'root' })
export class I18nService {
  readonly lang = signal<Lang>(storedLang());
  readonly dir = computed(() => (this.lang() === 'ar' ? 'rtl' : 'ltr'));
  readonly dict = computed<Dict>(() => DICT[this.lang()]);

  constructor() {
    effect(() => {
      const l = this.lang();
      document.documentElement.lang = l;
      document.documentElement.dir = this.dir();
      document.title = l === 'ar'
        ? 'سيف الدين علي — مطور واجهات أمامية'
        : 'Saif Eldeen Ali — Front-end Developer';
      try { localStorage.setItem(STORE_KEY, l); } catch { /* ignore */ }
    });
  }

  t(key: string): string {
    return this.dict()[key] ?? key;
  }

  toggle(): void {
    this.lang.set(this.lang() === 'en' ? 'ar' : 'en');
  }
}
