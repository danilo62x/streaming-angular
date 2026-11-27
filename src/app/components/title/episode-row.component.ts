import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { Episode } from '@app/data/types';
import { formatDuration } from '@app/lib/format';
import { IconComponent } from '@app/components/ui/icon-base.component';

/** A single episode line item: still, number, title, synopsis, duration. */
@Component({
  selector: 'app-episode-row',
  standalone: true,
  imports: [RouterLink, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a
      [routerLink]="['/assistir', titleSlug()]"
      [queryParams]="{ ep: episode().id }"
      [class]="
        'group flex gap-4 rounded-xl border p-3 transition ' +
        (active() ? 'border-brand-500 bg-brand-500/10' : 'border-white/10 hover:border-white/25 hover:bg-white/5')
      "
    >
      <div class="relative aspect-video w-32 shrink-0 overflow-hidden rounded-lg bg-gray-800 sm:w-40">
        <img [src]="episode().still" [alt]="episode().title" loading="lazy" class="h-full w-full object-cover" />
        <span class="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 transition group-hover:opacity-100">
          <app-icon name="play-circle" [size]="32" class="text-white" />
        </span>
      </div>
      <div class="min-w-0 flex-1">
        <div class="flex items-center justify-between gap-2">
          <h4 class="truncate text-sm font-semibold text-white">{{ episode().number }}. {{ episode().title }}</h4>
          <span class="shrink-0 text-xs text-white/50">{{ duration() }}</span>
        </div>
        <p class="mt-1 line-clamp-2 text-xs text-white/60">{{ episode().synopsis }}</p>
      </div>
    </a>
  `,
})
export class EpisodeRowComponent {
  readonly episode = input.required<Episode>();
  readonly titleSlug = input.required<string>();
  readonly active = input<boolean>(false);

  readonly duration = computed(() => formatDuration(this.episode().duration));
}
