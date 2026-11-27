import { ChangeDetectionStrategy, Component, ElementRef, HostListener, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';
import { UiService } from '@app/core/services/ui.service';
import { AuthService } from '@app/core/services/auth.service';
import { IconComponent } from '@app/components/ui/icon-base.component';
import { LanguageSwitcherComponent } from '@app/components/ui/language-switcher.component';
import { AvatarComponent } from '@app/components/ui/avatar.component';

const NOTIFICATIONS = [
  { id: 1, text: 'Engrenagem entrou no Top 10 da semana', time: 'Há 12 min', read: false },
  { id: 2, text: '320 novos assinantes nas últimas 24h', time: 'Há 1 hora', read: false },
  { id: 3, text: 'Relatório mensal de audiência disponível', time: 'Ontem', read: true },
];

@Component({
  selector: 'app-app-header',
  standalone: true,
  imports: [RouterLink, TranslocoModule, IconComponent, LanguageSwitcherComponent, AvatarComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header *transloco="let t" class="surface-header sticky top-0 z-30 flex w-full border-b">
      <div class="flex flex-grow items-center justify-between gap-4 px-4 py-3 md:px-6 2xl:px-10">
        <div class="flex items-center gap-3">
          <button
            type="button"
            class="flex h-10 w-10 items-center justify-center rounded-lg border border-themed text-muted hover:bg-gray-50 dark:hover:bg-gray-800"
            (click)="onToggleSidebar()"
            aria-label="Toggle sidebar"
          >
            <app-icon name="menu" [size]="20" />
          </button>

          <div class="hidden md:block">
            <div class="relative">
              <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"><app-icon name="search" [size]="18" /></span>
              <input
                type="text"
                [placeholder]="t('appNav.searchPlaceholder')"
                class="h-10 w-[260px] rounded-lg border border-themed bg-gray-50 pl-10 pr-4 text-sm text-body placeholder-gray-400 outline-none focus:border-brand-300 focus-ring dark:bg-gray-900 xl:w-[340px]"
              />
            </div>
          </div>
        </div>

        <div class="flex items-center gap-2">
          <a routerLink="/" class="hidden h-10 items-center gap-2 rounded-lg border border-themed px-3 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800 sm:flex">
            <app-icon name="play" [size]="16" /> {{ t('appNav.viewSite') }}
          </a>
          <app-language-switcher />
          <button
            type="button"
            class="flex h-10 w-10 items-center justify-center rounded-full border border-themed text-muted hover:bg-gray-50 dark:hover:bg-gray-800"
            (click)="ui.toggleDarkMode()"
            aria-label="Toggle dark mode"
          >
            <app-icon [name]="ui.darkMode() ? 'sun' : 'moon'" [size]="18" />
          </button>

          <div class="relative" #notifRef>
            <button
              type="button"
              class="relative flex h-10 w-10 items-center justify-center rounded-full border border-themed text-muted hover:bg-gray-50 dark:hover:bg-gray-800"
              aria-label="Notifications"
              (click)="notifOpen.set(!notifOpen()); $event.stopPropagation()"
            >
              <app-icon name="bell" [size]="18" />
              <span class="absolute top-1.5 right-1.5 flex h-2 w-2">
                <span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-error-400 opacity-75"></span>
                <span class="relative inline-flex h-2 w-2 rounded-full bg-error-500"></span>
              </span>
            </button>
            @if (notifOpen()) {
              <div class="surface-card absolute right-0 mt-3 w-80 rounded-xl border shadow-theme-lg">
                <div class="flex items-center justify-between border-b border-themed px-4 py-3">
                  <p class="text-sm font-semibold text-heading">{{ t('appNav.notifications') }}</p>
                </div>
                <ul class="max-h-72 divide-y divide-themed overflow-y-auto">
                  @for (n of notifications; track n.id) {
                    <li class="flex gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800">
                      <span [class]="'mt-1.5 flex h-2 w-2 shrink-0 rounded-full ' + (n.read ? 'bg-gray-300' : 'bg-brand-500')"></span>
                      <div class="flex-1">
                        <p class="text-sm text-body">{{ n.text }}</p>
                        <p class="mt-0.5 text-xs text-muted">{{ n.time }}</p>
                      </div>
                    </li>
                  }
                </ul>
              </div>
            }
          </div>

          <div class="relative" #dropdownRef>
            <button type="button" class="ml-1 flex items-center gap-3" (click)="dropdownOpen.set(!dropdownOpen()); $event.stopPropagation()">
              <span class="hidden text-right lg:block">
                <span class="block text-sm font-medium text-heading">{{ auth.user()?.name || 'Admin' }}</span>
                <span class="block text-xs text-muted">{{ auth.user()?.role || '—' }}</span>
              </span>
              <app-avatar [src]="auth.user()?.avatar" [name]="auth.user()?.name" size="sm" />
              <app-icon name="chevron-down" [size]="16" class="text-muted" />
            </button>

            @if (dropdownOpen()) {
              <div class="surface-card absolute right-0 mt-3 w-56 rounded-xl border shadow-theme-lg">
                <div class="border-b border-themed px-4 py-3">
                  <p class="text-sm font-medium text-heading">{{ auth.user()?.name || 'Admin' }}</p>
                  <p class="truncate text-xs text-muted">{{ auth.user()?.email || '' }}</p>
                </div>
                <ul class="py-1">
                  <li>
                    <a routerLink="/app/configuracoes" (click)="dropdownOpen.set(false)" class="flex items-center gap-2 px-4 py-2 text-sm text-body hover:bg-gray-50 dark:hover:bg-gray-800">
                      <app-icon name="settings" [size]="16" /> {{ t('appNav.settings') }}
                    </a>
                  </li>
                </ul>
                <div class="border-t border-themed py-1">
                  <button type="button" class="flex w-full items-center gap-2 px-4 py-2 text-sm text-error-600 hover:bg-error-50 dark:hover:bg-error-500/10" (click)="handleLogout()">
                    <app-icon name="logout" [size]="16" /> {{ t('appNav.logout') }}
                  </button>
                </div>
              </div>
            }
          </div>
        </div>
      </div>
    </header>
  `,
})
export class AppHeaderComponent {
  ui = inject(UiService);
  auth = inject(AuthService);
  private router = inject(Router);
  private host = inject(ElementRef<HTMLElement>);

  readonly notifications = NOTIFICATIONS;
  readonly dropdownOpen = signal(false);
  readonly notifOpen = signal(false);

  onToggleSidebar() {
    if (window.innerWidth < 1024) this.ui.toggleSidebarMobile();
    else this.ui.toggleSidebar();
  }

  handleLogout() {
    this.auth.logout();
    this.router.navigateByUrl('/login');
    this.dropdownOpen.set(false);
  }

  @HostListener('document:click', ['$event'])
  onDocClick(e: MouseEvent) {
    if (!this.host.nativeElement.contains(e.target as Node)) {
      this.dropdownOpen.set(false);
      this.notifOpen.set(false);
    }
  }
}
