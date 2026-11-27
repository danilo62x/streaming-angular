import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import type { ApexOptions } from 'apexcharts';
import { usePageTitle } from '@app/core/page-title';
import { getMetrics, getViewsSeries, getGenreShare, getTopTitles } from '@app/data/query';
import { getTitle, getGenre, getPlan, subscribers } from '@app/data/mock';
import { formatCompact, formatCurrency, formatNumber } from '@app/lib/format';
import { ApexChartComponent } from '@app/components/ui/apex-chart.component';
import { BadgeComponent } from '@app/components/ui/badge.component';
import { AvatarComponent } from '@app/components/ui/avatar.component';
import { IconComponent } from '@app/components/ui/icon-base.component';

interface Kpi {
  title: string;
  value: string;
  icon: string;
  accentClass: string;
  delta: number;
}

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [RouterLink, TranslocoModule, ApexChartComponent, BadgeComponent, AvatarComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div *transloco="let t" class="space-y-6">
      <header>
        <h1 class="text-2xl font-bold text-heading">{{ t('dashboard.title') }}</h1>
        <p class="mt-1 text-sm text-muted">{{ t('dashboard.subtitle') }}</p>
      </header>

      <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        @for (k of kpis(t); track k.title) {
          <div class="surface-card rounded-2xl border p-5">
            <div class="flex items-start justify-between">
              <span [class]="'flex h-11 w-11 items-center justify-center rounded-xl ' + k.accentClass">
                <app-icon [name]="k.icon" [size]="22" />
              </span>
              <span [class]="'inline-flex items-center gap-0.5 text-xs font-semibold ' + (k.delta >= 0 ? 'text-success-600' : 'text-error-600')">
                <app-icon [name]="k.delta >= 0 ? 'arrow-up' : 'arrow-down'" [size]="12" />
                {{ abs(k.delta) }}%
              </span>
            </div>
            <p class="mt-4 text-2xl font-bold text-heading">{{ k.value }}</p>
            <p class="mt-1 text-sm text-muted">{{ k.title }}</p>
          </div>
        }
      </div>

      <div class="grid gap-4 lg:grid-cols-3">
        <div class="surface-card rounded-2xl border p-5 lg:col-span-2">
          <h3 class="text-base font-semibold text-heading">{{ t('dashboard.viewsTitle') }}</h3>
          <p class="mb-2 text-sm text-muted">{{ t('dashboard.viewsSubtitle') }}</p>
          <app-apex-chart type="area" [series]="viewsChartSeries(t)" [options]="viewsOptions()" [height]="320" />
        </div>
        <div class="surface-card rounded-2xl border p-5">
          <h3 class="text-base font-semibold text-heading">{{ t('dashboard.genreTitle') }}</h3>
          <p class="mb-2 text-sm text-muted">{{ t('dashboard.genreSubtitle') }}</p>
          <app-apex-chart type="donut" [series]="donutSeries" [options]="donutOptions(t)" [height]="320" />
        </div>
      </div>

      <div class="grid gap-4 lg:grid-cols-2">
        <div class="surface-card rounded-2xl border p-5">
          <h3 class="mb-4 text-base font-semibold text-heading">{{ t('dashboard.topTitles') }}</h3>
          <ul class="space-y-3">
            @for (row of topRows(); track row.slug; let i = $index) {
              <li class="flex items-center gap-3">
                <span class="w-5 text-sm font-bold text-muted">{{ i + 1 }}</span>
                <img [src]="row.title.poster" [alt]="row.title.name" class="h-12 w-9 rounded object-cover" />
                <div class="min-w-0 flex-1">
                  <a [routerLink]="['/titulo', row.title.slug]" class="truncate text-sm font-medium text-heading hover:text-brand-600">{{ row.title.name }}</a>
                  <p class="text-xs text-muted">{{ t('dashboard.viewsLabel', { count: fmt(row.views) }) }}</p>
                </div>
                <app-badge color="gray">{{ row.title.type === 'series' ? t('common.series') : t('common.movie') }}</app-badge>
              </li>
            }
          </ul>
        </div>

        <div class="surface-card rounded-2xl border p-5">
          <h3 class="mb-4 text-base font-semibold text-heading">{{ t('dashboard.recentSubscribers') }}</h3>
          <ul class="space-y-3">
            @for (s of recent; track s.id) {
              <li class="flex items-center gap-3">
                <app-avatar [src]="s.avatar" [name]="s.name" size="sm" />
                <div class="min-w-0 flex-1">
                  <p class="truncate text-sm font-medium text-heading">{{ s.name }}</p>
                  <p class="truncate text-xs text-muted">{{ s.email }}</p>
                </div>
                <app-badge [color]="s.status === 'active' ? 'success' : s.status === 'paused' ? 'warning' : 'error'" [dot]="true">
                  {{ t('plans.names.' + (planKey(s.planSlug))) }}
                </app-badge>
              </li>
            }
          </ul>
        </div>
      </div>
    </div>
  `,
})
export class DashboardPageComponent {
  private transloco = inject(TranslocoService);

  readonly metrics = getMetrics();
  readonly views = getViewsSeries();
  readonly share = getGenreShare();
  readonly top = getTopTitles();
  readonly donutSeries = this.share.map((s) => s.views);

  readonly recent = [...subscribers].sort((a, b) => +new Date(b.since) - +new Date(a.since)).slice(0, 6);

  readonly topRows = computed(() =>
    this.top
      .map((tt) => ({ slug: tt.slug, views: tt.views, title: getTitle(tt.slug) }))
      .filter((r): r is { slug: string; views: number; title: NonNullable<typeof r.title> } => !!r.title)
  );

  readonly viewsOptions = computed<ApexOptions>(() => ({
    chart: { type: 'area', stacked: false },
    xaxis: { categories: this.views.map((v) => v.label) },
    fill: { type: 'gradient', gradient: { opacityFrom: 0.4, opacityTo: 0.05 } },
    legend: { show: true, position: 'top', horizontalAlign: 'right' },
  }));

  constructor() {
    usePageTitle('dashboard.title');
  }

  private lang() {
    return this.transloco.getActiveLang();
  }

  abs(n: number) {
    return Math.abs(n);
  }
  fmt(n: number) {
    return formatNumber(n, this.lang());
  }
  planKey(slug: string) {
    return getPlan(slug)?.key ?? 'basic';
  }

  kpis(t: (k: string) => string): Kpi[] {
    const m = this.metrics;
    const lang = this.lang();
    return [
      { title: t('dashboard.kpiSubscribers'), value: formatCompact(m.subscribers, lang), icon: 'users', accentClass: 'bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400', delta: m.subscribersDelta },
      { title: t('dashboard.kpiChurn'), value: `${m.churn}%`, icon: 'trending-down', accentClass: 'bg-warning-50 text-warning-600 dark:bg-warning-500/15 dark:text-warning-500', delta: m.churnDelta },
      { title: t('dashboard.kpiHours'), value: formatCompact(m.hoursWatched, lang), icon: 'clock', accentClass: 'bg-success-50 text-success-600 dark:bg-success-500/15 dark:text-success-500', delta: m.hoursWatchedDelta },
      { title: t('dashboard.kpiMrr'), value: formatCurrency(m.mrr, lang), icon: 'dollar', accentClass: 'bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400', delta: m.mrrDelta },
    ];
  }

  viewsChartSeries(t: (k: string) => string) {
    return [
      { name: t('dashboard.views'), data: this.views.map((v) => v.views) },
      { name: t('dashboard.hours'), data: this.views.map((v) => v.hours) },
    ];
  }

  donutOptions(t: (k: string) => string): ApexOptions {
    return {
      labels: this.share.map((s) => t(`genres.${getGenre(s.genre)?.key ?? s.genre}`)),
      legend: { position: 'bottom' },
      dataLabels: { enabled: false },
      plotOptions: { pie: { donut: { size: '68%' } } },
    };
  }
}
