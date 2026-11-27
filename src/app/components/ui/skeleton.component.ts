import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-skeleton',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div [class]="classes()" [style.width]="widthStyle()" [style.height]="heightStyle()"></div>`,
})
export class SkeletonComponent {
  readonly variant = input<'line' | 'circle' | 'rect'>('line');
  readonly width = input<string | number | undefined>(undefined);
  readonly height = input<string | number | undefined>(undefined);
  readonly className = input<string>('', { alias: 'class' });

  readonly widthStyle = computed(() => {
    const w = this.width();
    return w == null ? null : typeof w === 'number' ? `${w}px` : w;
  });
  readonly heightStyle = computed(() => {
    const h = this.height();
    return h == null ? null : typeof h === 'number' ? `${h}px` : h;
  });

  readonly classes = computed(() => {
    const base = 'animate-pulse bg-gray-200 dark:bg-gray-700';
    const v = this.variant();
    const shape = v === 'circle' ? 'rounded-full' : v === 'rect' ? 'rounded-xl' : 'rounded-md';
    const defaults = v === 'circle' ? 'h-10 w-10' : v === 'rect' ? 'h-24 w-full' : 'h-3.5 w-full';
    const hasDims = this.width() != null || this.height() != null;
    return `${base} ${shape} ${hasDims ? '' : defaults} ${this.className()}`;
  });
}
