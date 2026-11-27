import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle } from '@app/core/page-title';
import { plans } from '@app/data/mock';
import type { Plan } from '@app/data/types';
import { UiService } from '@app/core/services/ui.service';
import { formatCurrency } from '@app/lib/format';
import { PlanCardComponent } from '@app/components/title/plan-card.component';
import { IconComponent } from '@app/components/ui/icon-base.component';

@Component({
  selector: 'app-plans-page',
  standalone: true,
  imports: [TranslocoModule, PlanCardComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div *transloco="let t" class="min-h-screen pb-20 pt-28" style="background-color: var(--tx-body-bg)">
      <div class="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <header class="text-center">
          <h1 class="text-3xl font-extrabold text-heading sm:text-4xl">{{ t('plans.title') }}</h1>
          <p class="mt-2 text-base text-muted">{{ t('plans.subtitle') }}</p>
        </header>

        <div class="mt-10 grid gap-6 md:grid-cols-3">
          @for (plan of plans; track plan.id) {
            <app-plan-card [plan]="plan" (choose)="onChoose($event, t)" />
          }
        </div>

        <section class="mt-14">
          <h2 class="mb-4 text-center text-xl font-bold text-heading">{{ t('plans.compareTitle') }}</h2>
          <div class="surface-card overflow-hidden rounded-2xl border">
            <div class="overflow-x-auto">
              <table class="w-full text-sm">
                <thead>
                  <tr class="border-b border-themed">
                    <th class="px-5 py-4 text-left font-medium text-muted">{{ t('plans.feature') }}</th>
                    @for (p of plans; track p.id) {
                      <th class="px-5 py-4 text-center font-semibold text-heading">{{ t('plans.names.' + p.key) }}</th>
                    }
                  </tr>
                </thead>
                <tbody>
                  <tr class="border-b border-themed">
                    <td class="px-5 py-3.5 text-body">{{ t('plans.featureScreens') }}</td>
                    @for (p of plans; track p.id) {
                      <td class="px-5 py-3.5 text-center font-medium text-heading">{{ p.screens }}</td>
                    }
                  </tr>
                  <tr class="border-b border-themed">
                    <td class="px-5 py-3.5 text-body">{{ t('plans.featureQuality') }}</td>
                    @for (p of plans; track p.id) {
                      <td class="px-5 py-3.5 text-center font-medium text-heading">{{ p.quality }}</td>
                    }
                  </tr>
                  <tr class="border-b border-themed">
                    <td class="px-5 py-3.5 text-body">{{ t('plans.featureDownloads') }}</td>
                    @for (p of plans; track p.id) {
                      <td class="px-5 py-3.5 text-center font-medium text-heading">
                        @if (p.downloads) { <app-icon name="check" [size]="16" class="mx-auto text-success-500" /> }
                        @else { <span class="text-muted">—</span> }
                      </td>
                    }
                  </tr>
                  <tr class="border-b border-themed">
                    <td class="px-5 py-3.5 text-body">{{ t('plans.featureCatalog') }}</td>
                    @for (p of plans; track p.id) {
                      <td class="px-5 py-3.5 text-center"><app-icon name="check" [size]="16" class="mx-auto text-success-500" /></td>
                    }
                  </tr>
                  <tr class="border-b border-themed">
                    <td class="px-5 py-3.5 text-body">{{ t('plans.featureCancel') }}</td>
                    @for (p of plans; track p.id) {
                      <td class="px-5 py-3.5 text-center"><app-icon name="check" [size]="16" class="mx-auto text-success-500" /></td>
                    }
                  </tr>
                  <tr>
                    <td class="px-5 py-4 text-body">{{ t('plans.perMonth') }}</td>
                    @for (p of plans; track p.id) {
                      <td class="px-5 py-4 text-center font-bold text-brand-600 dark:text-brand-400">{{ price(p) }}</td>
                    }
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>
    </div>
  `,
})
export class PlansPageComponent {
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);
  readonly plans = plans;

  constructor() {
    usePageTitle('plans.title');
  }

  price(p: Plan): string {
    return formatCurrency(p.price, this.transloco.getActiveLang());
  }

  onChoose(p: Plan, t: (k: string, params?: object) => string) {
    this.ui.notifySuccess(
      `${t('plans.choose')}: ${t('plans.names.' + p.key)} · ${formatCurrency(p.price, this.transloco.getActiveLang())}${t('plans.perMonth')}`
    );
  }
}
