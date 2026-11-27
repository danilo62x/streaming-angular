import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import type { Title } from '@app/data/types';
import { WatchService } from '@app/core/services/watch.service';
import { formatDuration, formatRating } from '@app/lib/format';
import { totalEpisodes } from '@app/data/mock';
import { IconComponent } from '@app/components/ui/icon-base.component';

/**
 * Poster card with a hover state that scales up and reveals quick actions and
 * metadata — the building block of every carousel row and the catalog grid.
 */
@Component({
  selector: 'app-title-card',
  standalone: true,
  imports: [RouterLink, TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div *transloco="let t" class="group relative w-full">
      <a [routerLink]="['/titulo', title().slug]" class="block">
        <div class="relative overflow-hidden rounded-xl bg-gray-800 shadow-theme-md ring-1 ring-white/5 transition-transform duration-300 group-hover:scale-[1.04] group-hover:ring-white/20">
          <div class="aspect-[2/3] w-full">
            <img [src]="title().poster" [alt]="title().name" loading="lazy" class="h-full w-full object-cover" />
          </div>

          <span class="absolute left-2 top-2 rounded-md bg-black/70 px-1.5 py-0.5 text-[10px] font-bold text-white">
            {{ title().maturity }}
          </span>

          <div class="pointer-events-none absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/90 via-black/30 to-transparent p-3 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
            <h3 class="line-clamp-2 text-sm font-semibold text-white">{{ title().name }}</h3>
            <div class="mt-1 flex items-center gap-2 text-[11px] text-white/70">
              <span class="flex items-center gap-1 text-warning-400">
                <app-icon name="star" [size]="11" class="fill-current" /> {{ rating() }}
              </span>
              <span>·</span>
              <span>{{ title().year }}</span>
              <span>·</span>
              <span>{{ meta(t) }}</span>
            </div>
          </div>
        </div>
      </a>

      <div class="pointer-events-none absolute right-2 top-2 flex gap-1.5 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
        <a
          [routerLink]="['/assistir', title().slug]"
          class="pointer-events-auto flex h-8 w-8 items-center justify-center rounded-full bg-white text-gray-900 shadow-md transition hover:scale-105"
          [attr.aria-label]="t('home.watchNow')"
        >
          <app-icon name="play" [size]="14" />
        </a>
        <button
          type="button"
          (click)="watch.toggleWatchlist(title().slug)"
          [class]="
            'pointer-events-auto flex h-8 w-8 items-center justify-center rounded-full border shadow-md transition hover:scale-105 ' +
            (inList() ? 'border-brand-500 bg-brand-500 text-white' : 'border-white/40 bg-black/60 text-white')
          "
          [attr.aria-label]="t('titleDetail.addToList')"
        >
          <app-icon [name]="inList() ? 'check' : 'plus'" [size]="14" />
        </button>
      </div>

      @if (showProgress() && progress()) {
        <div class="mt-2 h-1 w-full overflow-hidden rounded-full bg-white/15">
          <div class="h-full rounded-full bg-brand-500" [style.width.%]="progress()!.progress"></div>
        </div>
      }
    </div>
  `,
})
export class TitleCardComponent {
  protected watch = inject(WatchService);
  private transloco = inject(TranslocoService);

  readonly title = input.required<Title>();
  readonly showProgress = input<boolean>(false);

  readonly inList = computed(() => {
    this.watch.watchlist();
    return this.watch.isInWatchlist(this.title().slug);
  });
  readonly progress = computed(() => {
    this.watch.progress();
    return this.watch.getProgress(this.title().slug);
  });
  readonly rating = computed(() => formatRating(this.title().rating));

  meta(t: (k: string, p?: object) => string): string {
    const title = this.title();
    if (title.type === 'series') {
      return `${totalEpisodes(title)} ${t('common.episodes').toLowerCase()}`;
    }
    return title.runtime ? formatDuration(title.runtime) : '';
  }
}
