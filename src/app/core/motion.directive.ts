import { Directive, ElementRef, HostListener, inject } from '@angular/core';

/**
 * The loader's ignition, borrowed for every click: a lime sweep across the
 * element plus a soft ring pulse. Sound is handled once, globally, in AppComponent.
 *
 * Usage: <button appMotion>…</button>
 */
@Directive({
  selector: '[appMotion]',
  standalone: true,
  host: { class: 'motion' }
})
export class MotionDirective {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private timer: number | null = null;

  @HostListener('pointerdown')
  onPointerDown(): void {
    const node = this.el.nativeElement;
    node.classList.remove('go');
    void node.offsetWidth; // restart the animation
    node.classList.add('go');

    if (this.timer !== null) window.clearTimeout(this.timer);
    this.timer = window.setTimeout(() => node.classList.remove('go'), 680);
  }
}
