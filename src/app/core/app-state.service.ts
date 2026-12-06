import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class AppStateService {
  /** true once the loader has finished and the page is free to animate in */
  readonly loaded = signal(false);
  markLoaded(): void { this.loaded.set(true); }
}
