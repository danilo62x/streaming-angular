import { ChangeDetectionStrategy, Component, OnChanges, computed, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoModule } from '@jsverse/transloco';
import { formatTimecode } from '@app/lib/format';
import { IconComponent } from '@app/components/ui/icon-base.component';

/**
 * Fully styled but intentionally non-functional player. The controls are
 * interactive enough to feel real (play/pause, seek scrubbing, mute, volume)
 * without actually streaming anything.
 */
@Component({
  selector: 'app-video-player-mock',
  standalone: true,
  imports: [FormsModule, TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div *transloco="let t" class="group relative aspect-video w-full overflow-hidden rounded-xl bg-black ring-1 ring-white/10">
      <img [src]="poster()" [alt]="title()" class="absolute inset-0 h-full w-full object-cover opacity-60" />
      <div class="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-black/40"></div>

      <div class="absolute left-0 right-0 top-0 flex items-start justify-between p-4 sm:p-6">
        <div>
          <p class="text-xs uppercase tracking-wider text-white/60">{{ t('player.playing') }}</p>
          <h2 class="mt-1 text-lg font-bold text-white sm:text-2xl">{{ title() }}</h2>
          @if (subtitle()) { <p class="text-sm text-white/70">{{ subtitle() }}</p> }
        </div>
      </div>

      <button
        type="button"
        (click)="playing.set(!playing())"
        class="absolute inset-0 flex items-center justify-center"
        [attr.aria-label]="playing() ? 'Pause' : 'Play'"
      >
        <span class="flex h-16 w-16 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition group-hover:bg-white/25 sm:h-20 sm:w-20">
          <app-icon [name]="playing() ? 'pause' : 'play'" [size]="32" />
        </span>
      </button>

      <div class="absolute inset-x-0 bottom-0 space-y-2 bg-gradient-to-t from-black/90 to-transparent p-4 sm:p-5">
        <input
          type="range"
          [min]="0"
          [max]="100"
          [ngModel]="progress()"
          (ngModelChange)="progress.set(+$event)"
          class="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/25"
          [style.background]="seekBg()"
          aria-label="Seek"
        />

        <div class="flex items-center gap-3 text-white">
          <button type="button" (click)="playing.set(!playing())" aria-label="Play/Pause">
            <app-icon [name]="playing() ? 'pause' : 'play'" [size]="22" />
          </button>
          <button type="button" (click)="progress.set(max(0, progress() - 5))" aria-label="Rewind">
            <app-icon name="skip-back" [size]="20" />
          </button>
          <button type="button" (click)="progress.set(min(100, progress() + 5))" aria-label="Forward">
            <app-icon name="skip-forward" [size]="20" />
          </button>

          <div class="flex items-center gap-2">
            <button type="button" (click)="muted.set(!muted())" aria-label="Mute">
              <app-icon [name]="muted() || volume() === 0 ? 'volume-x' : 'volume'" [size]="20" />
            </button>
            <input
              type="range"
              [min]="0"
              [max]="100"
              [ngModel]="muted() ? 0 : volume()"
              (ngModelChange)="onVolume(+$event)"
              class="hidden h-1 w-20 cursor-pointer appearance-none rounded-full bg-white/25 sm:block"
              aria-label="Volume"
            />
          </div>

          <span class="ml-1 text-xs tabular-nums text-white/80">{{ currentTime() }} / {{ totalTime() }}</span>

          <div class="ml-auto flex items-center gap-3">
            <span class="hidden rounded border border-white/30 px-1.5 text-[10px] font-semibold sm:inline">{{ t('player.subtitles') }}</span>
            <button type="button" [attr.aria-label]="t('player.quality')">
              <app-icon name="settings2" [size]="20" />
            </button>
            <button type="button" aria-label="Fullscreen">
              <app-icon name="fullscreen" [size]="20" />
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class VideoPlayerMockComponent implements OnChanges {
  readonly poster = input.required<string>();
  readonly title = input.required<string>();
  readonly subtitle = input<string>('');
  readonly durationSeconds = input<number>(5400);
  readonly initialProgress = input<number>(0);

  readonly playing = signal(false);
  readonly progress = signal(0);
  readonly muted = signal(false);
  readonly volume = signal(80);

  readonly seekBg = computed(
    () => `linear-gradient(to right, #465fff ${this.progress()}%, rgba(255,255,255,0.25) ${this.progress()}%)`
  );
  readonly currentTime = computed(() => formatTimecode((this.progress() / 100) * this.durationSeconds()));
  readonly totalTime = computed(() => formatTimecode(this.durationSeconds()));

  ngOnChanges() {
    this.progress.set(this.initialProgress());
  }

  onVolume(v: number) {
    this.volume.set(v);
    this.muted.set(false);
  }

  max = Math.max;
  min = Math.min;
}
