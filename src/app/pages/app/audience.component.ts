import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import type { ApexOptions } from 'apexcharts';
import { usePageTitle } from '@app/core/page-title';
import { retentionSeries, deviceShare, viewsSeries } from '@app/data/mock';
import { ApexChartComponent } from '@app/components/ui/apex-chart.component';

@Component({
  selector: 'app-audience-page',
  standalone: true,
  imports: [TranslocoModule, ApexChartComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div *transloco="let t" class="space-y-6">
      <header>
        <h1 class="text-2xl font-bold text-heading">{{ t('audience.title') }}</h1>
        <p class="mt-1 text-sm text-muted">{{ t('audience.subtitle') }}</p>
      </header>

      <div class="surface-card rounded-2xl border p-5">
        <h3 class="text-base font-semibold text-heading">{{ t('audience.retentionTitle') }}</h3>
        <p class="mb-2 text-sm text-muted">{{ t('audience.retentionSubtitle') }}</p>
        <app-apex-chart type="line" [series]="retentionData(t)" [options]="retentionOptions(t)" [height]="320" />
      </div>

      <div class="grid gap-4 lg:grid-cols-3">
        <div class="surface-card rounded-2xl border p-5 lg:col-span-2">
          <h3 class="text-base font-semibold text-heading">{{ t('audience.hoursTitle') }}</h3>
          <p class="mb-2 text-sm text-muted">{{ t('audience.hoursSubtitle') }}</p>
          <app-apex-chart type="bar" [series]="hoursData(t)" [options]="hoursOptions()" [height]="320" />
        </div>
        <div class="surface-card rounded-2xl border p-5">
          <h3 class="text-base font-semibold text-heading">{{ t('audience.devicesTitle') }}</h3>
          <p class="mb-2 text-sm text-muted">{{ t('audience.devicesSubtitle') }}</p>
          <app-apex-chart type="donut" [series]="devicesData" [options]="devicesOptions(t)" [height]="320" />
        </div>
      </div>
    </div>
  `,
})
export class AudiencePageComponent {
  private transloco = inject(TranslocoService);

  readonly retention = retentionSeries;
  readonly devicesData = deviceShare.map((d) => d.value);
  readonly views = viewsSeries;

  constructor() {
    usePageTitle('audience.title');
  }

  retentionOptions(t: (k: string, p?: object) => string): ApexOptions {
    return {
      chart: { type: 'line' },
      xaxis: { categories: this.retention.map((_, i) => t('audience.minute', { n: i * 10 })) },
      yaxis: { max: 100, labels: { formatter: (v: number) => `${Math.round(v)}%` } },
      stroke: { curve: 'smooth', width: 3 },
      markers: { size: 4 },
    };
  }
  retentionData(t: (k: string) => string) {
    return [{ name: t('audience.retentionTitle'), data: this.retention }];
  }

  hoursOptions(): ApexOptions {
    return {
      chart: { type: 'bar' },
      xaxis: { categories: this.views.map((v) => v.label) },
      plotOptions: { bar: { borderRadius: 4, columnWidth: '55%' } },
    };
  }
  hoursData(t: (k: string) => string) {
    return [{ name: t('dashboard.hours'), data: this.views.map((v) => v.hours) }];
  }

  devicesOptions(t: (k: string) => string): ApexOptions {
    return {
      labels: deviceShare.map((d) => t(`audience.devices.${d.device}`)),
      legend: { position: 'bottom' },
      plotOptions: { pie: { donut: { size: '62%' } } },
      dataLabels: { enabled: true, formatter: (val: number) => `${Math.round(Number(val))}%` },
    };
  }
}
