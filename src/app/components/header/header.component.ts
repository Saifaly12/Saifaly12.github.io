import { Component, inject } from '@angular/core';
import { I18nService } from '../../core/i18n.service';
import { SoundService } from '../../core/sound.service';
import { ThemeService } from '../../core/theme.service';
import { MotionDirective } from '../../core/motion.directive';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [MotionDirective],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css'
})
export class HeaderComponent {
  readonly i18n = inject(I18nService);
  readonly sound = inject(SoundService);
  readonly theme = inject(ThemeService);
  private readonly reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  toggleSound(): void { this.sound.toggleMuted(); }
  toggleLang(): void { this.i18n.toggle(); }
  toggleTheme(): void { this.theme.toggle(); }

  goHome(event: Event): void {
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: this.reduced ? 'auto' : 'smooth' });
  }
}
