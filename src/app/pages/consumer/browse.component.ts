import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslocoModule } from '@jsverse/transloco';
import { usePageTitle } from '@app/core/page-title';
import { CatalogService } from '@app/core/services/catalog.service';
import { filterTitles, sortTitles, paginate } from '@app/data/query';
import type { SortKey } from '@app/data/types';
import { TitleCardComponent } from '@app/components/title/title-card.component';
import { FilterBarComponent } from '@app/components/title/filter-bar.component';
import { PaginationComponent } from '@app/components/ui/pagination.component';
import { EmptyStateComponent } from '@app/components/ui/empty-state.component';
import { IconComponent } from '@app/components/ui/icon-base.component';

const PER_PAGE = 18;

@Component({
  selector: 'app-browse-page',
  standalone: true,
  imports: [FormsModule, TranslocoModule, TitleCardComponent, FilterBarComponent, PaginationComponent, EmptyStateComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div *transloco="let t" class="bg-gray-950 pb-16 pt-24 text-white">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header class="mb-6">
          <h1 class="text-2xl font-bold sm:text-3xl">{{ t('browse.title') }}</h1>
          <p class="mt-1 text-sm text-white/60">{{ t('browse.subtitle') }}</p>
        </header>

        <div class="mb-5 max-w-md">
          <div class="relative">
            <span class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-white/50">
              <app-icon name="search" [size]="18" />
            </span>
            <input
              [ngModel]="query()"
              (ngModelChange)="onQuery($event)"
              [placeholder]="t('common.searchPlaceholder')"
              class="h-11 w-full rounded-full border border-white/15 bg-white/5 pl-11 pr-4 text-sm text-white placeholder:text-white/40 outline-none focus:border-brand-400"
            />
          </div>
        </div>

        <app-filter-bar
          [genre]="genre()"
          [type]="type()"
          [sort]="sort()"
          [hasActive]="hasActive()"
          (onGenre)="setGenre($event)"
          (onType)="setType($event)"
          (onSort)="setSort($event)"
          (clear)="clearAll()"
        />

        <p class="mt-6 text-sm text-white/50">{{ t('browse.results', { count: results().length }) }}</p>

        @if (pageItems().length === 0) {
          <div class="rounded-2xl border border-white/10 bg-white/[0.02]">
            <app-empty-state icon="film" [title]="t('browse.emptyTitle')" [description]="t('browse.emptyDesc')" />
          </div>
        } @else {
          <div class="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            @for (tt of pageItems(); track tt.id) {
              <app-title-card [title]="tt" />
            }
          </div>
        }

        @if (totalPages() > 1) {
          <div class="mt-10">
            <app-pagination [page]="page()" [totalPages]="totalPages()" (onChange)="page.set($event)" />
          </div>
        }
      </div>
    </div>
  `,
})
export class BrowsePageComponent {
  private catalog = inject(CatalogService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  private params = toSignal(this.route.queryParamMap, { requireSync: true });

  readonly query = signal('');
  readonly genre = signal('');
  readonly type = signal('');
  readonly sort = signal<SortKey>('relevance');
  readonly page = signal(1);

  readonly results = computed(() => {
    const filtered = filterTitles(this.catalog.titles(), {
      query: this.query(),
      genre: this.genre(),
      type: this.type(),
      publishedOnly: true,
    });
    return sortTitles(filtered, this.sort());
  });

  readonly totalPages = computed(() => Math.ceil(this.results().length / PER_PAGE));
  readonly pageItems = computed(() =>
    paginate(this.results(), Math.min(this.page(), this.totalPages() || 1), PER_PAGE)
  );
  readonly hasActive = computed(
    () => !!(this.query() || this.genre() || this.type() || this.sort() !== 'relevance')
  );

  constructor() {
    usePageTitle('browse.title');
    // sync state from query params (e.g. arriving from navbar search / genre links)
    const p = this.params();
    this.query.set(p.get('q') ?? '');
    this.genre.set(p.get('genre') ?? '');
    this.type.set(p.get('type') ?? '');
    this.sort.set((p.get('sort') as SortKey) || 'relevance');
  }

  private updateParam(key: string, value: string) {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { [key]: value || null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
    this.page.set(1);
  }

  onQuery(v: string) {
    this.query.set(v);
    this.updateParam('q', v);
  }
  setGenre(g: string) {
    this.genre.set(g);
    this.updateParam('genre', g);
  }
  setType(ty: string) {
    this.type.set(ty);
    this.updateParam('type', ty);
  }
  setSort(s: SortKey) {
    this.sort.set(s);
    this.updateParam('sort', s === 'relevance' ? '' : s);
  }
  clearAll() {
    this.query.set('');
    this.genre.set('');
    this.type.set('');
    this.sort.set('relevance');
    this.router.navigate([], { relativeTo: this.route, queryParams: {}, replaceUrl: true });
    this.page.set(1);
  }
}
