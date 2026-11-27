import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import type { Title } from '@app/data/types';
import { WatchService } from '@app/core/services/watch.service';
import { UiService } from '@app/core/services/ui.service';
import { formatDuration, formatRating } from '@app/lib/format';
import { totalEpisodes, getGenre } from '@app/data/mock';
import { IconComponent } from '@app/components/ui/icon-base.component';

/** Full-bleed backdrop hero with title overlay and play / my-list actions. */
@Component({
  selector: 'app-hero-banner',
  standalone: true,
  imports: [RouterLink, TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section *transloco="let t" class="relative min-h-[78vh] w-full">
      <img [src]="title().backdrop" [alt]="title().name" class="absolute inset-0 h-full w-full object-cover" />
      <div class="absolute inset-0 bg-gradient-to-r from-gray-950 via-gray-950/70 to-transparent"></div>
      <div class="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-950/10 to-gray-950/40"></div>

      <div class="relative mx-auto flex min-h-[78vh] max-w-7xl flex-col justify-end px-4 pb-16 pt-28 sm:px-6 lg:px-8">
        <div class="max-w-2xl">
          <span class="inline-flex items-center gap-1.5 rounded-full bg-brand-500/90 px-3 py-1 text-xs font-semibold text-white">
            <app-icon [name]="title().type === 'series' ? 'tv' : 'film'" [size]="12" />
            {{ t('home.featuredBadge') }}
          </span>

          <h1 class="mt-4 text-4xl font-extrabold leading-tight text-white sm:text-5xl lg:text-6xl">{{ title().name }}</h1>
          <p class="mt-3 text-base italic text-white/70 sm:text-lg">{{ title().tagline }}</p>

          <div class="mt-4 flex flex-wrap items-center gap-3 text-sm text-white/80">
            <span class="flex items-center gap-1 font-semibold text-warning-400">
              <app-icon name="star" [size]="15" class="fill-current" /> {{ rating() }}
            </span>
            <span>{{ title().year }}</span>
            <span class="rounded border border-white/30 px-1.5 text-xs">{{ title().maturity }}</span>
            <span>{{ meta(t) }}</span>
            <span class="capitalize">{{ genreList(t) }}</span>
          </div>

          <p class="mt-4 line-clamp-3 max-w-xl text-sm text-white/80 sm:text-base">{{ title().synopsis }}</p>

          <div class="mt-7 flex flex-wrap gap-3">
            <a
              [routerLink]="['/assistir', title().slug]"
              class="flex h-12 items-center gap-2 rounded-lg bg-white px-7 text-base font-semibold text-gray-900 transition hover:bg-white/90"
            >
              <app-icon name="play" [size]="20" /> {{ t('home.watchNow') }}
            </a>
            <button
              type="button"
              (click)="toggle(t)"
              class="flex h-12 items-center gap-2 rounded-lg bg-white/15 px-6 text-base font-semibold text-white backdrop-blur transition hover:bg-white/25"
            >
              <app-icon [name]="inList() ? 'check' : 'plus'" [size]="20" /> {{ t('titleDetail.addToList') }}
            </button>
            <a
              [routerLink]="['/titulo', title().slug]"
              class="flex h-12 items-center gap-2 rounded-lg border border-white/30 px-6 text-base font-semibold text-white transition hover:bg-white/10"
            >
              <app-icon name="info" [size]="20" /> {{ t('home.moreInfo') }}
            </a>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class HeroBannerComponent {
  private watch = inject(WatchService);
  private ui = inject(UiService);
  private transloco = inject(TranslocoService);

  readonly title = input.required<Title>();

  readonly inList = computed(() => {
    this.watch.watchlist();
    return this.watch.isInWatchlist(this.title().slug);
  });
  readonly rating = computed(() => formatRating(this.title().rating));

  meta(t: (k: string, p?: object) => string): string {
    const title = this.title();
    if (title.type === 'movie' && title.runtime) return formatDuration(title.runtime);
    return `${totalEpisodes(title)} ${t('common.episodes').toLowerCase()}`;
  }

  genreList(t: (k: string, p?: object) => string): string {
    return this.title()
      .genres.map((g) => t(`genres.${getGenre(g)?.key ?? g}`))
      .join(' · ');
  }

  toggle(t: (k: string, p?: object) => string) {
    const added = this.watch.toggleWatchlist(this.title().slug);
    this.ui.notifySuccess(t(added ? 'titleDetail.addedToList' : 'titleDetail.removedFromList'));
  }
}
