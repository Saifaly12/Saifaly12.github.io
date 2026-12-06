import { Component, inject } from '@angular/core';
import { I18nService } from '../../core/i18n.service';
import { MotionDirective } from '../../core/motion.directive';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [MotionDirective],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.css'
})
export class FooterComponent {
  readonly i18n = inject(I18nService);
  private readonly reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  toTop(): void {
    window.scrollTo({ top: 0, behavior: this.reduced ? 'auto' : 'smooth' });
  }
}
