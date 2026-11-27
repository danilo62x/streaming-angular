import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { IconComponent } from './icon-base.component';

type Accent = 'brand' | 'success' | 'warning' | 'error';

const ACCENT: Record<Accent, string> = {
  brand: 'bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400',
  success: 'bg-success-50 text-success-600 dark:bg-success-500/15 dark:text-success-500',
  warning: 'bg-warning-50 text-warning-600 dark:bg-warning-500/15 dark:text-warning-500',
  error: 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500',
};

@Component({
  selector: 'app-kpi-card',
  standalone: true,
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="surface-card rounded-2xl border p-5">
      <div class="flex items-start justify-between">
        <span [class]="'flex h-11 w-11 items-center justify-center rounded-xl ' + accentClass()">
          <app-icon [name]="icon()" [size]="22" />
        </span>
        @if (delta() !== null) {
          <span [class]="'inline-flex items-center gap-0.5 text-xs font-semibold ' + (delta()! >= 0 ? 'text-success-600' : 'text-error-600')">
            <app-icon [name]="delta()! >= 0 ? 'arrow-up' : 'arrow-down'" [size]="12" />
            {{ absDelta() }}%
          </span>
        }
      </div>
      <p class="mt-4 text-2xl font-bold text-heading">{{ value() }}</p>
      <p class="mt-1 text-sm text-muted">{{ title() }}</p>
    </div>
  `,
})
export class KpiCardComponent {
  readonly title = input.required<string>();
  readonly value = input.required<string | number>();
  readonly icon = input.required<string>();
  readonly accent = input<Accent>('brand');
  readonly delta = input<number | null>(null);

  readonly accentClass = computed(() => ACCENT[this.accent()]);
  readonly absDelta = computed(() => Math.abs(this.delta() ?? 0));
}
