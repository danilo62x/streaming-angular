import { ChangeDetectionStrategy, Component, computed, effect, inject, input } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslocoModule } from '@jsverse/transloco';
import { usePageTitle, setLiteralTitle } from '@app/core/page-title';
import { CatalogService } from '@app/core/services/catalog.service';
import { WatchService } from '@app/core/services/watch.service';
import { findEpisode, firstEpisode } from '@app/data/mock';
import { relatedTitles } from '@app/data/query';
import { formatDuration } from '@app/lib/format';
import { VideoPlayerMockComponent } from '@app/components/player/video-player-mock.component';
import { EpisodeRowComponent } from '@app/components/title/episode-row.component';
import { TitleCardComponent } from '@app/components/title/title-card.component';
import { IconComponent } from '@app/components/ui/icon-base.component';

@Component({
  selector: 'app-watch-page',
  standalone: true,
  imports: [RouterLink, TranslocoModule, VideoPlayerMockComponent, EpisodeRowComponent, TitleCardComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (title(); as title) {
      <div *transloco="let t" class="min-h-screen bg-gray-950 pb-16 pt-20 text-white">
        <div class="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <a [routerLink]="['/titulo', title.slug]" class="mb-4 inline-flex items-center gap-1.5 text-sm text-white/60 transition hover:text-white">
            <app-icon name="chevron-left" [size]="16" /> {{ t('player.back') }}
          </a>

          <app-video-player-mock
            [poster]="title.backdrop"
            [title]="title.name"
            [subtitle]="subtitle(t)"
            [durationSeconds]="durationSeconds()"
            [initialProgress]="progress()?.progress ?? 0"
          />

          <div class="mt-5">
            <h1 class="text-xl font-bold sm:text-2xl">{{ title.name }}</h1>
            @if (isSeries() && episode()) {
              <p class="mt-1 text-sm text-white/60">
                {{ t('titleDetail.season', { number: season()?.number ?? 1 }) }} · {{ episode()!.number }}. {{ episode()!.title }} · {{ episodeDuration() }}
              </p>
            }
            <p class="mt-3 max-w-3xl text-sm text-white/75">{{ episode()?.synopsis ?? title.synopsis }}</p>
          </div>

          @if (upNextEpisodes().length > 0 || related().length > 0) {
            <section class="mt-10">
              <h2 class="mb-3 text-lg font-bold">{{ t('player.upNext') }}</h2>
              @if (upNextEpisodes().length > 0) {
                <div class="space-y-2">
                  @for (ep of upNextEpisodes(); track ep.id) {
                    <app-episode-row [episode]="ep" [titleSlug]="title.slug" />
                  }
                </div>
              } @else {
                <div class="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
                  @for (r of related(); track r.id) {
                    <app-title-card [title]="r" />
                  }
                </div>
              }
            </section>
          }
        </div>
      </div>
    }
  `,
})
export class WatchPageComponent {
  private catalog = inject(CatalogService);
  private watch = inject(WatchService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  readonly slug = input.required<string>();
  private params = toSignal(this.route.queryParamMap, { requireSync: true });

  readonly title = computed(() => {
    this.catalog.titles();
    const t = this.catalog.getTitle(this.slug());
    if (!t || t.status !== 'published') {
      queueMicrotask(() => this.router.navigateByUrl('/browse'));
      return undefined;
    }
    setLiteralTitle(t.name);
    return t;
  });

  readonly progress = computed(() => {
    this.watch.progress();
    const t = this.title();
    return t ? this.watch.getProgress(t.slug) : undefined;
  });

  private readonly found = computed(() => {
    const t = this.title();
    const epId = this.params().get('ep') ?? this.progress()?.episodeId ?? undefined;
    return t && epId ? findEpisode(t, epId) : undefined;
  });

  readonly episode = computed(() => {
    const t = this.title();
    return this.found()?.episode ?? (t ? firstEpisode(t) : undefined);
  });
  readonly season = computed(() => this.found()?.season);
  readonly isSeries = computed(() => this.title()?.type === 'series');

  readonly durationSeconds = computed(() => (this.episode()?.duration ?? this.title()?.runtime ?? 90) * 60);
  readonly episodeDuration = computed(() => formatDuration(this.episode()?.duration ?? 0));

  readonly upNextEpisodes = computed(() => {
    if (!this.isSeries()) return [];
    const s = this.season();
    const ep = this.episode();
    if (!s) return [];
    return s.episodes.filter((e) => !ep || e.number > ep.number).slice(0, 4);
  });

  readonly related = computed(() => {
    this.catalog.titles();
    const t = this.title();
    return t ? relatedTitles(t.slug, 6) : [];
  });

  constructor() {
    usePageTitle();
    // mark as "in progress" when the player opens (continue-watching seed)
    effect(() => {
      const t = this.title();
      if (t && !this.watch.getProgress(t.slug)) {
        this.watch.setProgress(t.slug, 8, this.episode()?.id);
      }
    });
  }

  subtitle(t: (k: string, p?: object) => string): string {
    const title = this.title();
    if (!title) return '';
    const ep = this.episode();
    const s = this.season();
    if (this.isSeries() && ep && s) {
      return `${t('player.season', { season: s.number })} · ${t('player.episode', { episode: ep.number })} · ${ep.title}`;
    }
    return title.tagline;
  }
}
