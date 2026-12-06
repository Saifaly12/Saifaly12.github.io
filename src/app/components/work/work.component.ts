import { Component, inject, signal } from '@angular/core';
import { I18nService } from '../../core/i18n.service';
import { MotionDirective } from '../../core/motion.directive';
import { RevealDirective } from '../../core/reveal.directive';
import { WORK } from '../../core/i18n.data';

@Component({
  selector: 'app-work',
  standalone: true,
  imports: [MotionDirective, RevealDirective],
  templateUrl: './work.component.html',
  styleUrl: './work.component.css'
})
export class WorkComponent {
  readonly i18n = inject(I18nService);
  readonly projects = WORK;
  readonly openIndex = signal<number | null>(null);

  toggle(index: number): void {
    this.openIndex.set(this.openIndex() === index ? null : index);
  }

  isOpen(index: number): boolean { return this.openIndex() === index; }
}
