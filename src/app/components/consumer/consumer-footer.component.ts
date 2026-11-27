import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';
import { genres } from '@app/data/mock';
import { IconComponent } from '@app/components/ui/icon-base.component';

const COMPANY = ['footer.about', 'footer.careers', 'footer.press', 'footer.blog'];
const SUPPORT = ['footer.help', 'footer.faq', 'footer.terms', 'footer.privacy'];
const SOCIAL = ['globe', 'mail', 'message-circle', 'star'];
const DEVICES = ['tv', 'monitor', 'smartphone', 'cast'];

@Component({
  selector: 'app-consumer-footer',
  standalone: true,
  imports: [RouterLink, TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer *transloco="let t" class="border-t border-white/10 bg-gray-950 text-white/70">
      <div class="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div class="grid grid-cols-2 gap-8 md:grid-cols-5">
          <div class="col-span-2">
            <div class="flex items-center gap-2.5">
              <span class="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white">
                <app-icon name="play" [size]="18" />
              </span>
              <span class="text-lg font-bold text-white">{{ t('brand') }}</span>
            </div>
            <p class="mt-4 max-w-xs text-sm">{{ t('footer.tagline') }}</p>
            <div class="mt-5 flex gap-2">
              @for (icon of social; track icon) {
                <a href="#" [attr.aria-label]="icon" class="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 transition hover:border-white/40 hover:text-white">
                  <app-icon [name]="icon" [size]="18" />
                </a>
              }
            </div>
          </div>

          <div>
            <h3 class="text-sm font-semibold text-white">{{ t('footer.explore') }}</h3>
            <ul class="mt-4 space-y-3">
              @for (g of genres.slice(0, 5); track g.slug) {
                <li>
                  <a [routerLink]="['/browse']" [queryParams]="{ genre: g.slug }" class="text-sm transition hover:text-white">
                    {{ t('genres.' + g.key) }}
                  </a>
                </li>
              }
            </ul>
          </div>

          <div>
            <h3 class="text-sm font-semibold text-white">{{ t('footer.company') }}</h3>
            <ul class="mt-4 space-y-3">
              @for (key of company; track key) {
                <li><a href="#" class="text-sm transition hover:text-white">{{ t(key) }}</a></li>
              }
            </ul>
          </div>

          <div>
            <h3 class="text-sm font-semibold text-white">{{ t('footer.support') }}</h3>
            <ul class="mt-4 space-y-3">
              @for (key of support; track key) {
                <li><a href="#" class="text-sm transition hover:text-white">{{ t(key) }}</a></li>
              }
            </ul>
          </div>
        </div>

        <div class="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 sm:flex-row sm:items-center">
          <p class="text-sm">© {{ year }} {{ t('brand') }}. {{ t('footer.rights') }}</p>
          <div class="flex items-center gap-3">
            <span class="text-xs uppercase tracking-wider text-white/40">{{ t('footer.devices') }}</span>
            @for (d of devices; track d) {
              <app-icon [name]="d" [size]="18" class="text-white/50" />
            }
          </div>
        </div>
      </div>
    </footer>
  `,
})
export class ConsumerFooterComponent {
  readonly genres = genres;
  readonly company = COMPANY;
  readonly support = SUPPORT;
  readonly social = SOCIAL;
  readonly devices = DEVICES;
  readonly year = new Date().getFullYear();
}
