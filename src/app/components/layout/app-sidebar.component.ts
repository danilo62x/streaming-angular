import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';
import { UiService } from '@app/core/services/ui.service';
import { AuthService } from '@app/core/services/auth.service';
import { IconComponent } from '@app/components/ui/icon-base.component';

interface NavItem {
  to: string;
  labelKey: string;
  icon: string;
  end?: boolean;
}

const SECTIONS: { titleKey: string; items: NavItem[] }[] = [
  {
    titleKey: 'appNav.main',
    items: [
      { to: '/app', labelKey: 'appNav.dashboard', icon: 'dashboard', end: true },
      { to: '/app/conteudo', labelKey: 'appNav.content', icon: 'film' },
      { to: '/app/assinantes', labelKey: 'appNav.subscribers', icon: 'users' },
    ],
  },
  {
    titleKey: 'appNav.analytics',
    items: [
      { to: '/app/audiencia', labelKey: 'appNav.audience', icon: 'activity' },
      { to: '/app/configuracoes', labelKey: 'appNav.settings', icon: 'settings' },
    ],
  },
];

@Component({
  selector: 'app-app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <aside
      *transloco="let t"
      [style.width]="widthStyle()"
      [class]="
        'surface-sidebar fixed left-0 top-0 z-50 flex h-screen flex-col overflow-y-hidden border-r px-4 transition-[transform,width] duration-300 lg:static lg:translate-x-0 ' +
        (ui.sidebarMobileOpen() ? 'translate-x-0' : '-translate-x-full')
      "
    >
      <div [class]="'flex items-center pt-7 pb-6 ' + (ui.sidebarCollapsed() ? 'justify-center' : 'justify-between')">
        <a routerLink="/app" class="flex items-center gap-2.5">
          <span class="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500 text-white shadow-theme-sm">
            <app-icon name="play" [size]="18" />
          </span>
          @if (!ui.sidebarCollapsed()) { <span class="text-lg font-semibold text-heading" data-brand-text>{{ t('brand') }}</span> }
        </a>
        @if (!ui.sidebarCollapsed()) {
          <button
            type="button"
            class="is-sidebar-inactive hidden h-8 w-8 items-center justify-center rounded-lg border border-themed lg:flex"
            (click)="ui.toggleSidebar()"
            [title]="t('appNav.collapse')"
          >
            <app-icon name="chevron-right" [size]="14" class="rotate-180" />
          </button>
        }
      </div>

      <div class="flex flex-col gap-5 overflow-y-auto no-scrollbar pb-4">
        @for (section of sections; track section.titleKey) {
          <nav>
            @if (!ui.sidebarCollapsed()) {
              <h3 class="mb-2 px-2 text-[11px] font-semibold uppercase tracking-wider">{{ t(section.titleKey) }}</h3>
            }
            <ul class="flex flex-col gap-1">
              @for (item of section.items; track item.to) {
                <li>
                  <a
                    [routerLink]="item.to"
                    routerLinkActive="is-sidebar-active"
                    #rla="routerLinkActive"
                    [routerLinkActiveOptions]="{ exact: item.end ?? false }"
                    [class]="navLinkClass(rla.isActive)"
                    [title]="ui.sidebarCollapsed() ? t(item.labelKey) : null"
                    (click)="ui.toggleSidebarMobile(false)"
                  >
                    <app-icon [name]="item.icon" [size]="20" />
                    @if (!ui.sidebarCollapsed()) { <span class="flex-1">{{ t(item.labelKey) }}</span> }
                  </a>
                </li>
              }
            </ul>
          </nav>
        }
      </div>

      <div class="mt-auto space-y-3 border-t border-themed py-4">
        @if (!ui.sidebarCollapsed()) {
          <a routerLink="/" class="flex items-center gap-3 rounded-xl bg-brand-50 p-4 dark:bg-brand-500/10">
            <app-icon name="play-circle" [size]="22" class="text-brand-500" />
            <span class="text-sm font-semibold text-heading">{{ t('appNav.viewSite') }}</span>
          </a>
        }
        <button
          type="button"
          [class]="navLinkClass(false)"
          [title]="ui.sidebarCollapsed() ? t('appNav.logout') : null"
          (click)="doLogout()"
        >
          <app-icon name="logout" [size]="20" />
          @if (!ui.sidebarCollapsed()) { <span>{{ t('appNav.logout') }}</span> }
        </button>
      </div>
    </aside>
  `,
})
export class AppSidebarComponent {
  ui = inject(UiService);
  private auth = inject(AuthService);
  private router = inject(Router);

  readonly sections = SECTIONS;

  widthStyle() {
    return this.ui.sidebarCollapsed() ? '90px' : '280px';
  }

  navLinkClass(active: boolean) {
    return (
      'group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ' +
      (this.ui.sidebarCollapsed() ? 'justify-center ' : '') +
      (active ? 'is-sidebar-active' : 'is-sidebar-inactive')
    );
  }

  doLogout() {
    this.auth.logout();
    this.router.navigateByUrl('/login');
  }
}
