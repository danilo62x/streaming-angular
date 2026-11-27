import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';
import { usePageTitle } from '@app/core/page-title';
import { WatchService } from '@app/core/services/watch.service';
import { CatalogService } from '@app/core/services/catalog.service';
import { TitleCardComponent } from '@app/components/title/title-card.component';
import { EmptyStateComponent } from '@app/components/ui/empty-state.component';

@Component({
  selector: 'app-my-list-page',
  standalone: true,
  imports: [RouterLink, TranslocoModule, TitleCardComponent, EmptyStateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div *transloco="let t" class="min-h-screen bg-gray-950 pb-16 pt-24 text-white">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header class="mb-6">
          <h1 class="text-2xl font-bold sm:text-3xl">{{ t('myList.title') }}</h1>
          <p class="mt-1 text-sm text-white/60">{{ t('myList.subtitle') }}</p>
        </header>

        @if (titles().length === 0) {
          <div class="rounded-2xl border border-white/10 bg-white/[0.02]">
            <app-empty-state icon="plus" [title]="t('myList.emptyTitle')" [description]="t('myList.emptyDesc')">
              <a routerLink="/browse" class="inline-flex h-11 items-center rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600">
                {{ t('myList.browse') }}
              </a>
            </app-empty-state>
          </div>
        } @else {
          <div class="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            @for (tt of titles(); track tt.id) {
              <app-title-card [title]="tt" />
            }
          </div>
        }
      </div>
    </div>
  `,
})
export class MyListPageComponent {
  private watch = inject(WatchService);
  private catalog = inject(CatalogService);

  readonly titles = computed(() => {
    this.catalog.titles();
    return this.watch
      .watchlist()
      .map((slug) => this.catalog.getTitle(slug))
      .filter((tt) => !!tt && tt.status === 'published') as NonNullable<ReturnType<CatalogService['getTitle']>>[];
  });

  constructor() {
    usePageTitle('myList.title');
  }
}
