import { ChangeDetectionStrategy, Component, TemplateRef, ViewChild, computed, inject, signal, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle } from '@app/core/page-title';
import { subscribers as allSubscribers, plans, getPlan } from '@app/data/mock';
import type { Subscriber } from '@app/data/types';
import { formatDate, formatNumber } from '@app/lib/format';
import { DataTableComponent, type DataColumn } from '@app/components/ui/data-table.component';
import { BadgeComponent } from '@app/components/ui/badge.component';
import { AvatarComponent } from '@app/components/ui/avatar.component';
import { IconComponent } from '@app/components/ui/icon-base.component';

const STATUSES: Subscriber['status'][] = ['active', 'paused', 'cancelled'];

@Component({
  selector: 'app-subscribers-page',
  standalone: true,
  imports: [FormsModule, TranslocoModule, DataTableComponent, BadgeComponent, AvatarComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div *transloco="let t" class="space-y-6">
      <header>
        <h1 class="text-2xl font-bold text-heading">{{ t('subscribers.title') }}</h1>
        <p class="mt-1 text-sm text-muted">{{ t('subscribers.subtitle') }}</p>
      </header>

      <div class="flex flex-wrap items-center gap-3">
        <div class="relative">
          <select [ngModel]="planFilter()" (ngModelChange)="planFilter.set($event)" class="focus-ring h-10 appearance-none rounded-lg border border-themed bg-transparent pl-3 pr-9 text-sm text-body" [attr.aria-label]="t('subscribers.filterPlan')">
            <option value="">{{ t('subscribers.filterPlan') }}: {{ t('common.all') }}</option>
            @for (p of plans; track p.slug) {
              <option [value]="p.slug">{{ t('subscribers.filterPlan') }}: {{ t('plans.names.' + p.key) }}</option>
            }
          </select>
          <span class="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-muted"><app-icon name="chevron-down" [size]="16" /></span>
        </div>
        <div class="relative">
          <select [ngModel]="statusFilter()" (ngModelChange)="statusFilter.set($event)" class="focus-ring h-10 appearance-none rounded-lg border border-themed bg-transparent pl-3 pr-9 text-sm text-body" [attr.aria-label]="t('subscribers.filterStatus')">
            <option value="">{{ t('subscribers.filterStatus') }}: {{ t('common.all') }}</option>
            @for (s of statuses; track s) {
              <option [value]="s">{{ t('subscribers.filterStatus') }}: {{ t('common.' + s) }}</option>
            }
          </select>
          <span class="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-muted"><app-icon name="chevron-down" [size]="16" /></span>
        </div>
        <span class="ml-auto text-sm text-muted">{{ t('subscribers.total', { count: data().length }) }}</span>
      </div>

      <app-data-table [columns]="columns(t)" [data]="data()" [pageSize]="10" />
    </div>

    <ng-template #nameTpl let-row>
      <div class="flex items-center gap-3">
        <app-avatar [src]="row.avatar" [name]="row.name" size="sm" />
        <div>
          <p class="font-medium text-heading">{{ row.name }}</p>
          <p class="text-xs text-muted">{{ row.email }}</p>
        </div>
      </div>
    </ng-template>
    <ng-template #planTpl let-row>
      <app-badge color="brand">{{ 'plans.names.' + planKey(row.planSlug) | transloco }}</app-badge>
    </ng-template>
    <ng-template #statusTpl let-row>
      <app-badge [color]="row.status === 'active' ? 'success' : row.status === 'paused' ? 'warning' : 'error'" [dot]="true">
        {{ 'common.' + row.status | transloco }}
      </app-badge>
    </ng-template>
    <ng-template #sinceTpl let-row>
      <span class="text-sm text-body">{{ since(row.since) }}</span>
    </ng-template>
    <ng-template #hoursTpl let-row>
      <span class="text-sm text-body">{{ num(row.hoursWatched) }}h</span>
    </ng-template>
  `,
})
export class SubscribersPageComponent implements AfterViewInit {
  private transloco = inject(TranslocoService);
  private cdr = inject(ChangeDetectorRef);

  readonly plans = plans;
  readonly statuses = STATUSES;
  readonly planFilter = signal('');
  readonly statusFilter = signal('');

  @ViewChild('nameTpl', { static: true }) nameTpl!: TemplateRef<{ $implicit: Subscriber }>;
  @ViewChild('planTpl', { static: true }) planTpl!: TemplateRef<{ $implicit: Subscriber }>;
  @ViewChild('statusTpl', { static: true }) statusTpl!: TemplateRef<{ $implicit: Subscriber }>;
  @ViewChild('sinceTpl', { static: true }) sinceTpl!: TemplateRef<{ $implicit: Subscriber }>;
  @ViewChild('hoursTpl', { static: true }) hoursTpl!: TemplateRef<{ $implicit: Subscriber }>;

  readonly data = computed(() =>
    allSubscribers.filter(
      (s) => (!this.planFilter() || s.planSlug === this.planFilter()) && (!this.statusFilter() || s.status === this.statusFilter())
    )
  );

  constructor() {
    usePageTitle('subscribers.title');
  }

  ngAfterViewInit() {
    this.cdr.detectChanges();
  }

  private lang() {
    return this.transloco.getActiveLang();
  }
  planKey(slug: string) {
    return getPlan(slug)?.key ?? 'basic';
  }
  since(iso: string) {
    return formatDate(iso, this.lang());
  }
  num(n: number) {
    return formatNumber(n, this.lang());
  }

  columns(t: (k: string) => string): DataColumn<Subscriber>[] {
    return [
      { id: 'name', header: t('subscribers.colName'), accessor: (r) => r.name, cell: this.nameTpl },
      { id: 'planSlug', header: t('subscribers.colPlan'), accessor: (r) => r.planSlug, cell: this.planTpl },
      { id: 'status', header: t('subscribers.colStatus'), accessor: (r) => r.status, cell: this.statusTpl },
      { id: 'since', header: t('subscribers.colSince'), accessor: (r) => r.since, cell: this.sinceTpl },
      { id: 'hoursWatched', header: t('subscribers.colHours'), accessor: (r) => r.hoursWatched, cell: this.hoursTpl },
    ];
  }
}
