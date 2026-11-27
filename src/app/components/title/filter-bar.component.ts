import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoModule } from '@jsverse/transloco';
import { genres } from '@app/data/mock';
import type { SortKey } from '@app/data/types';
import { GenrePillComponent } from './genre-pill.component';
import { IconComponent } from '@app/components/ui/icon-base.component';

@Component({
  selector: 'app-filter-bar',
  standalone: true,
  imports: [FormsModule, TranslocoModule, GenrePillComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div *transloco="let t" class="space-y-4">
      <div class="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        <app-genre-pill [label]="t('common.all')" [active]="genre === ''" (pick)="onGenre.emit('')" />
        @for (g of genres; track g.slug) {
          <app-genre-pill [label]="t('genres.' + g.key)" [icon]="g.icon" [active]="genre === g.slug" (pick)="onGenre.emit(g.slug)" />
        }
      </div>

      <div class="flex flex-wrap items-center gap-3">
        <div class="inline-flex rounded-lg border border-themed p-0.5">
          @for (ty of types; track ty) {
            <button
              type="button"
              (click)="onType.emit(ty)"
              [class]="
                'rounded-md px-3 py-1.5 text-sm font-medium transition ' +
                (type === ty ? 'bg-brand-500 text-white' : 'text-muted hover:text-body')
              "
            >
              {{ ty === '' ? t('common.all') : ty === 'movie' ? t('common.movies') : t('common.seriesPlural') }}
            </button>
          }
        </div>

        <div class="relative">
          <select
            [ngModel]="sort"
            (ngModelChange)="onSort.emit($event)"
            class="focus-ring h-10 appearance-none rounded-lg border border-themed bg-transparent pl-3 pr-9 text-sm text-body"
          >
            @for (s of sorts; track s) {
              <option [value]="s">{{ t('browse.sort.' + s) }}</option>
            }
          </select>
          <span class="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-muted">
            <app-icon name="chevron-down" [size]="16" />
          </span>
        </div>

        @if (hasActive) {
          <button
            type="button"
            (click)="clear.emit()"
            class="flex h-10 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-brand-600 transition hover:bg-brand-50 dark:text-brand-400 dark:hover:bg-brand-500/10"
          >
            <app-icon name="x" [size]="14" /> {{ t('browse.clear') }}
          </button>
        }
      </div>
    </div>
  `,
})
export class FilterBarComponent {
  @Input() genre = '';
  @Input() type = '';
  @Input() sort: SortKey = 'relevance';
  @Input() hasActive = false;

  @Output() onGenre = new EventEmitter<string>();
  @Output() onType = new EventEmitter<string>();
  @Output() onSort = new EventEmitter<SortKey>();
  @Output() clear = new EventEmitter<void>();

  readonly genres = genres;
  readonly sorts: SortKey[] = ['relevance', 'newest', 'rating', 'name'];
  readonly types = ['', 'movie', 'series'];
}
