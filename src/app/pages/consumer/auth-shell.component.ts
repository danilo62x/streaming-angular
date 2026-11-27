import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';
import { DEMO_CREDENTIALS } from '@app/core/services/auth.service';
import { IconComponent } from '@app/components/ui/icon-base.component';

@Component({
  selector: 'app-auth-shell',
  standalone: true,
  imports: [RouterLink, TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div *transloco="let t" class="flex min-h-screen">
      <div class="flex w-full flex-col justify-center px-5 py-10 sm:px-10 lg:w-1/2" style="background-color: var(--tx-body-bg)">
        <div class="mx-auto w-full max-w-sm">
          <a routerLink="/" class="mb-8 flex items-center gap-2.5">
            <span class="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white">
              <app-icon name="play" [size]="18" />
            </span>
            <span class="text-lg font-bold text-heading">{{ t('brand') }}</span>
          </a>

          <h1 class="text-2xl font-bold text-heading">{{ title }}</h1>
          <p class="mt-1.5 text-sm text-muted">{{ subtitle }}</p>

          <div class="mt-7"><ng-content /></div>

          <div class="mt-6 rounded-lg border border-themed bg-brand-50 px-4 py-3 text-xs text-brand-700 dark:bg-brand-500/10 dark:text-brand-300">
            {{ t('auth.demoHint', { email: demo.email, password: demo.password }) }}
          </div>

          <a routerLink="/" class="mt-6 inline-flex items-center gap-1.5 text-sm text-muted transition hover:text-body">
            <app-icon name="chevron-left" [size]="16" /> {{ t('auth.backHome') }}
          </a>
        </div>
      </div>

      <div class="relative hidden lg:block lg:w-1/2">
        <img src="https://images.unsplash.com/photo-1609619385002-f40f1df9b7eb?w=1200&h=1600&fit=crop&q=70&auto=format" alt="" class="absolute inset-0 h-full w-full object-cover" />
        <div class="absolute inset-0 bg-gradient-to-tr from-gray-950/90 via-brand-900/60 to-brand-600/40"></div>
        <div class="absolute bottom-12 left-12 right-12 text-white">
          <h2 class="text-3xl font-extrabold leading-tight">{{ t('footer.tagline') }}</h2>
        </div>
      </div>
    </div>
  `,
})
export class AuthShellComponent {
  @Input() title = '';
  @Input() subtitle = '';
  readonly demo = DEMO_CREDENTIALS;
}
