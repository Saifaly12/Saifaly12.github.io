import { Component, inject } from '@angular/core';
import { I18nService } from '../../core/i18n.service';
import { MotionDirective } from '../../core/motion.directive';
import { SOCIALS } from '../../core/i18n.data';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [MotionDirective],
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.css'
})
export class ContactComponent {
  readonly i18n = inject(I18nService);
  readonly socials = SOCIALS;
  readonly email = 'saifaldeinali27@gmail.com';
}
