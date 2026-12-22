import { Component, computed, inject } from '@angular/core';
import { I18nService } from '../../core/i18n.service';

/**
 * The CV card: a small square that sits between About and Selected work, so a
 * recruiter meets the CV before the project list. One icon opens the PDF in the
 * browser's viewer, the other downloads the file.
 */
@Component({
  selector: 'app-cv-card',
  standalone: true,
  template: `
    <div class="w-[min(1180px,calc(100%-48px))] mx-auto m640:w-[calc(100%-32px)] flex items-center justify-between gap-8 pb-[clamp(40px,7vh,72px)] m720:flex-col m720:items-start m720:gap-6">
      <div class="max-w-[46ch]">
        <div class="font-mono text-[11px] tracking-[.14em] uppercase text-muted ar:font-ar ar:text-[12px] ar:tracking-[0] ar:normal-case">
          <span class="text-lime">—</span> {{ ar() ? 'السيرة الذاتية' : 'Curriculum vitae' }}
        </div>
        <p class="m-0 mt-3 text-[14.5px] leading-[1.65] text-muted">
          {{ ar()
            ? 'صفحة واحدة، PDF. العين تفتحها في المتصفح، والسهم يحمّلها على جهازك.'
            : 'One page, PDF. The eye opens it in your browser, the arrow downloads it.' }}
        </p>
      </div>

      <div class="shrink-0 w-[188px] h-[188px] border border-line rounded-[12px] bg-[var(--panel)] p-[14px] flex flex-col justify-between [transition:border-color_.25s,background_.25s,transform_.25s] hover:border-[rgba(var(--glow),.45)] hover:bg-hover hover:[transform:translateY(-2px)]">
        <div class="flex items-start justify-between font-mono text-[10px] tracking-[.14em] uppercase text-muted">
          <span>PDF</span>
          <span>2026</span>
        </div>

        <div class="leading-none">
          <span class="cv-mark">CV</span>
          <span class="block mt-2 font-mono text-[9.5px] tracking-[.16em] uppercase text-muted">{{ ar() ? 'سيف الدين علي' : 'Saif Eldeen Ali' }}</span>
        </div>

        <div class="flex items-center gap-2">
          <a class="w-[38px] h-[38px] grid place-items-center rounded-[8px] border border-line text-muted [transition:color_.22s,border-color_.22s,background_.22s] hover:text-lime hover:border-[rgba(var(--glow),.55)] hover:bg-lime-soft"
             href="cv.pdf" target="_blank" rel="noopener"
             [attr.aria-label]="ar() ? 'اعرض السيرة الذاتية في المتصفح' : 'Open the CV in the browser'"
             [attr.title]="ar() ? 'اعرض السيرة' : 'View CV'">
            <svg class="w-[18px] h-[18px] block" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M1.8 12S5.4 5.4 12 5.4 22.2 12 22.2 12 18.6 18.6 12 18.6 1.8 12 1.8 12Z" />
              <circle cx="12" cy="12" r="3.1" />
            </svg>
          </a>
          <a class="w-[38px] h-[38px] grid place-items-center rounded-[8px] border border-line text-muted [transition:color_.22s,border-color_.22s,background_.22s] hover:text-lime hover:border-[rgba(var(--glow),.55)] hover:bg-lime-soft"
             href="cv.pdf" download="Saif-Eldeen-Ali-CV.pdf"
             [attr.aria-label]="ar() ? 'حمّل السيرة الذاتية' : 'Download the CV'"
             [attr.title]="ar() ? 'حمّل السيرة' : 'Download CV'">
            <svg class="w-[18px] h-[18px] block" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M12 3.4v11.2" />
              <path d="M7.4 10.2 12 14.8l4.6-4.6" />
              <path d="M4.6 19.4h14.8" />
            </svg>
          </a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    @font-face {
      font-family: 'Bricolage';
      src: url('/assets/fonts/bricolage-800.woff2') format('woff2');
      font-weight: 800;
      font-display: swap;
    }
    .cv-mark {
      display: block;
      font-family: 'Bricolage', var(--sans);
      font-weight: 800;
      font-size: 40px;
      line-height: 1;
      letter-spacing: -.02em;
      color: var(--lime);
    }
  `]
})
export class CvCardComponent {
  private readonly i18n = inject(I18nService);
  readonly ar = computed(() => this.i18n.lang() === 'ar');
}
