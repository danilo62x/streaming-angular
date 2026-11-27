import { ChangeDetectionStrategy, Component, ElementRef, Input, ViewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';
import type { Title } from '@app/data/types';
import { TitleCardComponent } from './title-card.component';
import { IconComponent } from '@app/components/ui/icon-base.component';

/** Horizontally-scrolling carousel of TitleCards with arrow controls. */
@Component({
  selector: 'app-content-row',
  standalone: true,
  imports: [RouterLink, TranslocoModule, TitleCardComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (titles.length > 0) {
      <section *transloco="let t" class="group/row relative">
        <div class="mb-3 flex items-center justify-between px-4 sm:px-6 lg:px-8">
          <h2 class="text-lg font-bold text-white sm:text-xl">{{ heading }}</h2>
          @if (href) {
            <a [routerLink]="hrefPath" [queryParams]="hrefQuery" class="flex items-center gap-1 text-sm font-medium text-white/60 transition hover:text-white">
              {{ t('common.viewAll') }} <app-icon name="chevron-right" [size]="14" />
            </a>
          }
        </div>

        <div class="relative">
          <button
            type="button"
            (click)="scrollBy(-1)"
            class="absolute left-0 top-0 z-10 hidden h-full w-12 items-center justify-center bg-gradient-to-r from-gray-950 to-transparent text-white opacity-0 transition-opacity hover:opacity-100 group-hover/row:opacity-100 lg:flex"
            aria-label="Scroll left"
          >
            <app-icon name="chevron-left" [size]="28" />
          </button>

          <div #scroller class="no-scrollbar flex gap-3 overflow-x-auto scroll-smooth px-4 pb-2 sm:px-6 lg:px-8">
            @for (tt of titles; track tt.id) {
              <div class="w-32 shrink-0 sm:w-36 md:w-40 lg:w-44">
                <app-title-card [title]="tt" [showProgress]="showProgress" />
              </div>
            }
          </div>

          <button
            type="button"
            (click)="scrollBy(1)"
            class="absolute right-0 top-0 z-10 hidden h-full w-12 items-center justify-center bg-gradient-to-l from-gray-950 to-transparent text-white opacity-0 transition-opacity hover:opacity-100 group-hover/row:opacity-100 lg:flex"
            aria-label="Scroll right"
          >
            <app-icon name="chevron-right" [size]="28" />
          </button>
        </div>
      </section>
    }
  `,
})
export class ContentRowComponent {
  @Input() heading = '';
  @Input() titles: Title[] = [];
  @Input() showProgress = false;
  @Input() set href(value: string | undefined) {
    this._href = value;
    if (value) {
      const [path, qs] = value.split('?');
      this.hrefPath = path;
      this.hrefQuery = {};
      if (qs) {
        for (const part of qs.split('&')) {
          const [k, v] = part.split('=');
          if (k) this.hrefQuery[k] = decodeURIComponent(v ?? '');
        }
      }
    }
  }
  get href() {
    return this._href;
  }

  private _href?: string;
  hrefPath = '/browse';
  hrefQuery: Record<string, string> = {};

  @ViewChild('scroller') scroller?: ElementRef<HTMLDivElement>;

  scrollBy(dir: number) {
    const el = this.scroller?.nativeElement;
    if (!el) return;
    el.scrollBy({ left: dir * (el.clientWidth * 0.8), behavior: 'smooth' });
  }
}
