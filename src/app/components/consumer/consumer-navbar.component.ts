import { ChangeDetectionStrategy, Component, ElementRef, HostListener, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter } from 'rxjs';
import { TranslocoModule } from '@jsverse/transloco';
import { AuthService } from '@app/core/services/auth.service';
import { UiService } from '@app/core/services/ui.service';
import { IconComponent } from '@app/components/ui/icon-base.component';
import { LanguageSwitcherComponent } from '@app/components/ui/language-switcher.component';
import { AvatarComponent } from '@app/components/ui/avatar.component';

/**
 * OTT-style top navigation: transparent while at the top of a page that has a
 * hero, turning into a solid surface once the user scrolls.
 */
@Component({
  selector: 'app-consumer-navbar',
  standalone: true,
  imports: [FormsModule, RouterLink, RouterLinkActive, TranslocoModule, IconComponent, LanguageSwitcherComponent, AvatarComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header
      *transloco="let t"
      [class]="
        'fixed top-0 z-40 w-full transition-colors duration-300 ' +
        (solid()
          ? 'border-b border-white/10 bg-gray-950/85 backdrop-blur-md'
          : 'bg-gradient-to-b from-black/70 to-transparent')
      "
    >
      <div class="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 text-white sm:px-6 lg:px-8">
        <a routerLink="/" class="flex items-center gap-2.5">
          <span class="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white shadow-theme-md">
            <app-icon name="play" [size]="18" />
          </span>
          <span class="text-lg font-bold tracking-tight">{{ t('brand') }}</span>
        </a>

        <nav class="ml-4 hidden items-center gap-1 lg:flex">
          <a routerLink="/" [routerLinkActiveOptions]="{ exact: true }" routerLinkActive="text-white" #h="routerLinkActive"
             [class]="linkBase + (h.isActive ? ' text-white' : ' text-white/70 hover:text-white')">{{ t('nav.home') }}</a>
          <a routerLink="/browse" routerLinkActive="text-white" #b="routerLinkActive"
             [class]="linkBase + (b.isActive ? ' text-white' : ' text-white/70 hover:text-white')">{{ t('nav.browse') }}</a>
          <a routerLink="/minha-lista" routerLinkActive="text-white" #m="routerLinkActive"
             [class]="linkBase + (m.isActive ? ' text-white' : ' text-white/70 hover:text-white')">{{ t('nav.myList') }}</a>
          <a routerLink="/planos" routerLinkActive="text-white" #p="routerLinkActive"
             [class]="linkBase + (p.isActive ? ' text-white' : ' text-white/70 hover:text-white')">{{ t('nav.plans') }}</a>
        </nav>

        <div class="ml-auto flex items-center gap-1 sm:gap-2">
          <form (ngSubmit)="submitSearch()" class="hidden items-center sm:flex">
            <div [class]="'flex items-center overflow-hidden rounded-full transition-all ' + (searchOpen() ? 'w-56 border border-white/30 bg-black/40 px-3' : 'w-10')">
              <button type="button" (click)="searchOpen.set(!searchOpen())" class="flex h-10 w-10 shrink-0 items-center justify-center text-white/80 hover:text-white" [attr.aria-label]="t('common.search')">
                <app-icon name="search" [size]="18" />
              </button>
              @if (searchOpen()) {
                <input
                  [(ngModel)]="queryText"
                  name="q"
                  [placeholder]="t('common.searchPlaceholder')"
                  class="h-10 w-full bg-transparent text-sm text-white placeholder:text-white/50 outline-none"
                />
              }
            </div>
          </form>

          <button
            type="button"
            (click)="ui.toggleDarkMode()"
            [attr.aria-label]="t('common.theme')"
            class="flex h-10 w-10 items-center justify-center rounded-full text-white/80 transition hover:bg-white/10 hover:text-white"
          >
            <app-icon [name]="ui.darkMode() ? 'sun' : 'moon'" [size]="18" />
          </button>
          <app-language-switcher [light]="true" />

          @if (auth.isAuthenticated()) {
            <div class="relative" #menu>
              <button type="button" (click)="menuOpen.set(!menuOpen()); $event.stopPropagation()" class="ml-1 flex items-center gap-2">
                <app-avatar [src]="auth.user()?.avatar" [name]="auth.user()?.name" size="sm" />
                <app-icon name="chevron-down" [size]="16" class="hidden text-white/70 sm:block" />
              </button>
              @if (menuOpen()) {
                <div class="surface-card absolute right-0 mt-3 w-52 rounded-xl border py-1 shadow-theme-lg">
                  <div class="border-b border-themed px-4 py-3">
                    <p class="text-sm font-medium text-heading">{{ auth.user()?.name }}</p>
                    <p class="truncate text-xs text-muted">{{ auth.user()?.email }}</p>
                  </div>
                  <a routerLink="/app" (click)="menuOpen.set(false)" class="flex items-center gap-2 px-4 py-2 text-sm text-body hover:bg-gray-50 dark:hover:bg-gray-800">
                    <app-icon name="dashboard" [size]="16" /> {{ t('nav.manage') }}
                  </a>
                  <a routerLink="/minha-lista" (click)="menuOpen.set(false)" class="flex items-center gap-2 px-4 py-2 text-sm text-body hover:bg-gray-50 dark:hover:bg-gray-800">
                    <app-icon name="plus" [size]="16" /> {{ t('nav.myList') }}
                  </a>
                </div>
              }
            </div>
          } @else {
            <a routerLink="/login" class="hidden h-10 items-center rounded-lg px-3 text-sm font-medium text-white/80 transition hover:text-white sm:flex">
              {{ t('nav.login') }}
            </a>
            <a routerLink="/registro" class="flex h-10 items-center rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600">
              {{ t('nav.register') }}
            </a>
          }
        </div>
      </div>
    </header>
  `,
})
export class ConsumerNavbarComponent {
  ui = inject(UiService);
  auth = inject(AuthService);
  private router = inject(Router);
  private host = inject(ElementRef<HTMLElement>);

  readonly linkBase = 'rounded-lg px-3 py-2 text-sm font-medium transition';
  queryText = '';
  readonly scrolled = signal(false);
  readonly searchOpen = signal(false);
  readonly menuOpen = signal(false);
  private readonly path = signal(this.router.url);

  // Pages that render a full-bleed hero behind the navbar.
  private readonly overHero = computed(() => {
    const p = this.path();
    return p === '/' || p.startsWith('/titulo/');
  });
  readonly solid = computed(() => this.scrolled() || !this.overHero());

  constructor() {
    this.router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe(() => {
      this.path.set(this.router.url);
    });
  }

  submitSearch() {
    const q = this.queryText.trim();
    if (q) this.router.navigate(['/browse'], { queryParams: { q } });
    this.searchOpen.set(false);
  }

  @HostListener('window:scroll')
  onScroll() {
    this.scrolled.set(window.scrollY > 24);
  }

  @HostListener('document:click', ['$event'])
  onDocClick(e: MouseEvent) {
    if (!this.host.nativeElement.contains(e.target as Node)) this.menuOpen.set(false);
  }
}
