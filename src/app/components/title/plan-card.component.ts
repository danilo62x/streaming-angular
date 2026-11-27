import { ChangeDetectionStrategy, Component, EventEmitter, Output, computed, inject, input } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import type { Plan } from '@app/data/types';
import { formatCurrency } from '@app/lib/format';
import { IconComponent } from '@app/components/ui/icon-base.component';

interface Feature {
  icon: string;
  label: string;
  muted?: boolean;
}

@Component({
  selector: 'app-plan-card',
  standalone: true,
  imports: [TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      *transloco="let t"
      [class]="
        'surface-card relative flex flex-col rounded-2xl border p-6 ' +
        (plan().highlight ? 'border-brand-500 shadow-theme-lg ring-1 ring-brand-500' : '')
      "
    >
      @if (plan().highlight) {
        <span class="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-brand-500 px-3 py-1 text-xs font-semibold text-white">
          {{ t('plans.popular') }}
        </span>
      }

      <h3 class="text-lg font-bold text-heading">{{ t('plans.names.' + plan().key) }}</h3>
      <p class="mt-1 text-sm text-muted">{{ t('plans.descriptions.' + plan().key) }}</p>

      <div class="mt-5 flex items-end gap-1">
        <span class="text-3xl font-extrabold text-heading">{{ price() }}</span>
        <span class="mb-1 text-sm text-muted">{{ t('plans.perMonth') }}</span>
      </div>

      <ul class="mt-6 flex-1 space-y-3">
        @for (f of features(t); track f.label) {
          <li [class]="'flex items-center gap-2.5 text-sm ' + (f.muted ? 'text-muted' : 'text-body')">
            <span [class]="'flex h-5 w-5 items-center justify-center rounded-full ' + (f.muted ? 'bg-gray-100 text-gray-400 dark:bg-gray-800' : 'bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400')">
              <app-icon [name]="f.icon" [size]="12" [strokeWidth]="2.4" />
            </span>
            {{ f.label }}
          </li>
        }
      </ul>

      <button
        type="button"
        (click)="choose.emit(plan())"
        [class]="
          'mt-7 h-11 rounded-lg text-sm font-semibold transition ' +
          (plan().highlight
            ? 'bg-brand-500 text-white hover:bg-brand-600'
            : 'border border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800')
        "
      >
        {{ t('plans.choose') }}
      </button>
    </div>
  `,
})
export class PlanCardComponent {
  private transloco = inject(TranslocoService);

  readonly plan = input.required<Plan>();
  @Output() choose = new EventEmitter<Plan>();

  readonly price = computed(() => {
    this.transloco.langChanges$;
    return formatCurrency(this.plan().price, this.transloco.getActiveLang());
  });

  features(t: (k: string, p?: object) => string): Feature[] {
    const p = this.plan();
    return [
      { icon: 'monitor', label: t(p.screens === 1 ? 'plans.screens_one' : 'plans.screens_other', { count: p.screens }) },
      { icon: 'tv', label: t('plans.quality', { quality: p.quality }) },
      { icon: p.downloads ? 'download' : 'x', label: p.downloads ? t('plans.downloads') : t('plans.noDownloads'), muted: !p.downloads },
      { icon: 'film', label: t('plans.featureCatalog') },
    ];
  }
}
