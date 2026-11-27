import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';
import { usePageTitle, setLiteralTitle } from '@app/core/page-title';
import { CatalogService } from '@app/core/services/catalog.service';
import { WatchService } from '@app/core/services/watch.service';
import { UiService } from '@app/core/services/ui.service';
import { relatedTitles } from '@app/data/query';
import { totalEpisodes, getGenre } from '@app/data/mock';
import { formatDuration, formatRating } from '@app/lib/format';
import { TabsComponent, type TabItem } from '@app/components/ui/tabs.component';
import { EpisodeRowComponent } from '@app/components/title/episode-row.component';
import { TitleCardComponent } from '@app/components/title/title-card.component';
import { IconComponent } from '@app/components/ui/icon-base.component';

@Component({
  selector: 'app-title-detail-page',
  standalone: true,
  imports: [RouterLink, TranslocoModule, TabsComponent, EpisodeRowComponent, TitleCardComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (title(); as title) {
      <div *transloco="let t" class="bg-gray-950 pb-16 text-white">
        <div class="relative min-h-[60vh] w-full">
          <img [src]="title.backdrop" [alt]="title.name" class="absolute inset-0 h-full w-full object-cover" />
          <div class="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-950/60 to-gray-950/30"></div>
          <div class="relative mx-auto flex min-h-[60vh] max-w-7xl flex-col justify-end px-4 pb-10 pt-28 sm:px-6 lg:px-8">
            <div class="flex flex-col gap-6 md:flex-row md:items-end">
              <img [src]="title.poster" [alt]="title.name" class="hidden w-40 shrink-0 rounded-xl shadow-theme-xl ring-1 ring-white/10 md:block" />
              <div class="max-w-2xl">
                <span class="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur">
                  <app-icon [name]="title.type === 'series' ? 'tv' : 'film'" [size]="12" />
                  {{ title.type === 'series' ? t('common.series') : t('common.movie') }}
                </span>
                <h1 class="mt-3 text-3xl font-extrabold sm:text-5xl">{{ title.name }}</h1>
                <p class="mt-2 text-base italic text-white/70">{{ title.tagline }}</p>
                <div class="mt-3 flex flex-wrap items-center gap-3 text-sm text-white/80">
                  <span class="flex items-center gap-1 font-semibold text-warning-400">
                    <app-icon name="star" [size]="15" class="fill-current" /> {{ rating() }}
                  </span>
                  <span>{{ title.year }}</span>
                  <span class="rounded border border-white/30 px-1.5 text-xs">{{ title.maturity }}</span>
                  <span>{{ meta(t) }}</span>
                </div>

                <div class="mt-6 flex flex-wrap gap-3">
                  <a [routerLink]="['/assistir', title.slug]" class="flex h-12 items-center gap-2 rounded-lg bg-white px-7 text-base font-semibold text-gray-900 transition hover:bg-white/90">
                    <app-icon name="play" [size]="20" /> {{ (progress() && progress()!.progress > 0) ? t('titleDetail.resume') : t('titleDetail.watch') }}
                  </a>
                  <button type="button" (click)="toggle(t)" class="flex h-12 items-center gap-2 rounded-lg bg-white/15 px-6 text-base font-semibold backdrop-blur transition hover:bg-white/25">
                    <app-icon [name]="inList() ? 'check' : 'plus'" [size]="20" /> {{ inList() ? t('titleDetail.inList') : t('titleDetail.addToList') }}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <section class="mt-8">
            <h2 class="text-lg font-bold">{{ t('titleDetail.synopsis') }}</h2>
            <p class="mt-2 max-w-3xl text-sm leading-relaxed text-white/75">{{ title.synopsis }}</p>
          </section>

          <section class="mt-8 [&_*]:!text-white/80 [&_[role=tab][aria-selected=true]]:!text-white">
            <app-tabs [tabs]="tabs(t)" [value]="activeTab()" (onChange)="tab.set($event)">
              @switch (tabKey()) {
                @case ('episodes') {
                  <div class="space-y-4">
                    @if ((title.seasons?.length ?? 0) > 1) {
                      <div class="flex flex-wrap gap-2">
                        @for (s of title.seasons; track s.id; let i = $index) {
                          <button
                            type="button"
                            (click)="seasonIdx.set(i)"
                            [class]="
                              'rounded-lg px-3 py-1.5 text-sm font-medium transition ' +
                              (i === seasonIdx() ? 'bg-brand-500 text-white' : 'border border-white/15 text-white/70 hover:text-white')
                            "
                          >
                            {{ t('titleDetail.season', { number: s.number }) }}
                          </button>
                        }
                      </div>
                    }
                    <div class="space-y-2">
                      @for (ep of season()?.episodes ?? []; track ep.id) {
                        <app-episode-row [episode]="ep" [titleSlug]="title.slug" [active]="progress()?.episodeId === ep.id" />
                      }
                    </div>
                  </div>
                }
                @case ('details') {
                  <dl class="grid gap-4 sm:grid-cols-2">
                    <div>
                      <dt class="text-xs uppercase tracking-wider text-white/40">{{ t('titleDetail.director') }}</dt>
                      <dd class="mt-1 text-sm text-white/90">{{ title.director }}</dd>
                    </div>
                    <div>
                      <dt class="text-xs uppercase tracking-wider text-white/40">{{ t('titleDetail.cast') }}</dt>
                      <dd class="mt-1 text-sm text-white/90">{{ title.cast.length ? title.cast.join(', ') : '—' }}</dd>
                    </div>
                    <div>
                      <dt class="text-xs uppercase tracking-wider text-white/40">{{ t('titleDetail.genresLabel') }}</dt>
                      <dd class="mt-1 text-sm text-white/90">{{ genreList(t) }}</dd>
                    </div>
                    <div>
                      <dt class="text-xs uppercase tracking-wider text-white/40">{{ t('common.year') }}</dt>
                      <dd class="mt-1 text-sm text-white/90">{{ title.year }}</dd>
                    </div>
                  </dl>
                }
                @case ('related') {
                  <div class="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                    @for (r of related(); track r.id) {
                      <app-title-card [title]="r" />
                    }
                  </div>
                }
              }
            </app-tabs>
          </section>
        </div>
      </div>
    }
  `,
})
export class TitleDetailPageComponent {
  private catalog = inject(CatalogService);
  private watch = inject(WatchService);
  private ui = inject(UiService);
  private router = inject(Router);

  readonly slug = input.required<string>();
  readonly tab = signal(0);
  readonly seasonIdx = signal(0);

  readonly title = computed(() => {
    this.catalog.titles();
    const t = this.catalog.getTitle(this.slug());
    if (!t || t.status !== 'published') {
      // redirect side-effect handled lazily; render nothing
      queueMicrotask(() => this.router.navigateByUrl('/browse'));
      return undefined;
    }
    setLiteralTitle(t.name);
    return t;
  });

  readonly inList = computed(() => {
    this.watch.watchlist();
    const t = this.title();
    return t ? this.watch.isInWatchlist(t.slug) : false;
  });
  readonly progress = computed(() => {
    this.watch.progress();
    const t = this.title();
    return t ? this.watch.getProgress(t.slug) : undefined;
  });
  readonly rating = computed(() => formatRating(this.title()?.rating ?? 0));
  readonly related = computed(() => {
    this.catalog.titles();
    const t = this.title();
    return t ? relatedTitles(t.slug) : [];
  });
  readonly season = computed(() => this.title()?.seasons?.[this.seasonIdx()]);

  private readonly tabKeys = computed<string[]>(() => {
    const t = this.title();
    const keys: string[] = [];
    if (t?.type === 'series' && t.seasons?.length) keys.push('episodes');
    keys.push('details');
    if (this.related().length) keys.push('related');
    return keys;
  });
  readonly activeTab = computed(() => Math.min(this.tab(), this.tabKeys().length - 1));
  readonly tabKey = computed(() => this.tabKeys()[this.activeTab()]);

  constructor() {
    usePageTitle();
  }

  tabs(t: (k: string, p?: object) => string): TabItem[] {
    return this.tabKeys().map((key) => {
      if (key === 'episodes') return { label: t('titleDetail.seasonsTab'), icon: 'tv' };
      if (key === 'related') return { label: t('titleDetail.relatedTab'), icon: 'film' };
      return { label: t('titleDetail.detailsTab'), icon: 'info' };
    });
  }

  meta(t: (k: string, p?: object) => string): string {
    const title = this.title();
    if (!title) return '';
    if (title.type === 'movie' && title.runtime) return formatDuration(title.runtime);
    const count = title.seasons?.length ?? 0;
    return t(count === 1 ? 'common.season_one' : 'common.season_other', { count });
  }

  genreList(t: (k: string, p?: object) => string): string {
    return (this.title()?.genres ?? []).map((g) => t(`genres.${getGenre(g)?.key ?? g}`)).join(', ');
  }

  toggle(t: (k: string, p?: object) => string) {
    const title = this.title();
    if (!title) return;
    const added = this.watch.toggleWatchlist(title.slug);
    this.ui.notifySuccess(t(added ? 'titleDetail.addedToList' : 'titleDetail.removedFromList'));
  }
}
