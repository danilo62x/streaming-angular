import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';
import { usePageTitle } from '@app/core/page-title';
import { IconComponent } from '@app/components/ui/icon-base.component';

@Component({
  selector: 'app-not-found-page',
  standalone: true,
  imports: [RouterLink, TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div *transloco="let t" class="flex min-h-screen flex-col items-center justify-center bg-gray-950 px-4 text-center text-white">
      <span class="flex h-20 w-20 items-center justify-center rounded-2xl bg-brand-500/15 text-brand-400">
        <app-icon name="film" [size]="40" />
      </span>
      <p class="mt-8 text-7xl font-extrabold tracking-tight">404</p>
      <h1 class="mt-3 text-xl font-bold">{{ t('notFound.title') }}</h1>
      <p class="mt-2 max-w-md text-sm text-white/60">{{ t('notFound.desc') }}</p>
      <a routerLink="/" class="mt-8 flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-semibold text-white transition hover:bg-brand-600">
        <app-icon name="play" [size]="18" /> {{ t('notFound.home') }}
      </a>
    </div>
  `,
})
export class NotFoundPageComponent {
  constructor() {
    usePageTitle('notFound.title');
  }
}
