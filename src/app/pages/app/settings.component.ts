import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle } from '@app/core/page-title';
import { AuthService } from '@app/core/services/auth.service';
import { UiService } from '@app/core/services/ui.service';
import { LANGUAGES } from '@app/core/transloco-loader';
import { TabsComponent, type TabItem } from '@app/components/ui/tabs.component';
import { SwitchToggleComponent } from '@app/components/ui/switch-toggle.component';
import { AvatarComponent } from '@app/components/ui/avatar.component';

@Component({
  selector: 'app-settings-page',
  standalone: true,
  imports: [FormsModule, TranslocoModule, TabsComponent, SwitchToggleComponent, AvatarComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div *transloco="let t" class="space-y-6">
      <header>
        <h1 class="text-2xl font-bold text-heading">{{ t('settings.title') }}</h1>
        <p class="mt-1 text-sm text-muted">{{ t('settings.subtitle') }}</p>
      </header>
      <div class="surface-card rounded-2xl border p-5">
        <app-tabs [tabs]="tabs(t)" [value]="tab()" (onChange)="tab.set($event)">
          @switch (tab()) {
            @case (0) {
              <div class="max-w-lg space-y-5">
                <div class="flex items-center gap-4">
                  <app-avatar [src]="auth.user()?.avatar" [name]="auth.user()?.name" size="xl" />
                  <div>
                    <p class="font-medium text-heading">{{ auth.user()?.name }}</p>
                    <p class="text-sm text-muted">{{ auth.user()?.role }}</p>
                  </div>
                </div>
                <div class="space-y-1.5">
                  <label class="block text-sm font-medium text-heading">{{ t('settings.name') }}</label>
                  <input [class]="input" [(ngModel)]="name" />
                </div>
                <div class="space-y-1.5">
                  <label class="block text-sm font-medium text-heading">{{ t('settings.email') }}</label>
                  <input [class]="input" type="email" [(ngModel)]="email" />
                </div>
                <button type="button" (click)="saveProfile(t)" class="h-11 rounded-lg bg-brand-500 px-6 text-sm font-semibold text-white transition hover:bg-brand-600">{{ t('common.save') }}</button>
              </div>
            }
            @case (1) {
              <div class="max-w-lg space-y-5">
                <div class="space-y-1.5">
                  <label class="block text-sm font-medium text-heading">{{ t('settings.platformName') }}</label>
                  <input [class]="input" [(ngModel)]="platformName" />
                </div>
                <div class="space-y-1.5">
                  <label class="block text-sm font-medium text-heading">{{ t('settings.supportEmail') }}</label>
                  <input [class]="input" type="email" [(ngModel)]="supportEmail" />
                </div>
                <div class="space-y-1.5">
                  <label class="block text-sm font-medium text-heading">{{ t('settings.language') }}</label>
                  <select [class]="input" [ngModel]="activeLang()" (ngModelChange)="changeLang($event)">
                    @for (l of languages; track l.code) { <option [value]="l.code">{{ l.label }}</option> }
                  </select>
                </div>
                <div class="flex items-start justify-between gap-4 rounded-xl border border-themed p-4">
                  <div><p class="text-sm font-medium text-heading">{{ t('settings.darkMode') }}</p><p class="mt-0.5 text-xs text-muted">{{ t('settings.darkModeDesc') }}</p></div>
                  <app-switch-toggle [checked]="ui.darkMode()" (change)="ui.setDarkMode($event)" />
                </div>
                <div class="flex items-start justify-between gap-4 rounded-xl border border-themed p-4">
                  <div><p class="text-sm font-medium text-heading">{{ t('settings.autoplay') }}</p><p class="mt-0.5 text-xs text-muted">{{ t('settings.autoplayDesc') }}</p></div>
                  <app-switch-toggle [checked]="autoplay()" (change)="autoplay.set($event)" />
                </div>
                <div class="flex items-start justify-between gap-4 rounded-xl border border-themed p-4">
                  <div><p class="text-sm font-medium text-heading">{{ t('settings.maturityFilter') }}</p><p class="mt-0.5 text-xs text-muted">{{ t('settings.maturityFilterDesc') }}</p></div>
                  <app-switch-toggle [checked]="maturityFilter()" (change)="maturityFilter.set($event)" />
                </div>
                <button type="button" (click)="saved(t)" class="h-11 rounded-lg bg-brand-500 px-6 text-sm font-semibold text-white transition hover:bg-brand-600">{{ t('common.save') }}</button>
              </div>
            }
            @case (2) {
              <div class="max-w-lg space-y-5">
                <div class="flex items-start justify-between gap-4 rounded-xl border border-themed p-4">
                  <div><p class="text-sm font-medium text-heading">{{ t('settings.notifyNewTitles') }}</p><p class="mt-0.5 text-xs text-muted">{{ t('settings.notifyNewTitlesDesc') }}</p></div>
                  <app-switch-toggle [checked]="notifyNewTitles()" (change)="notifyNewTitles.set($event)" />
                </div>
                <div class="flex items-start justify-between gap-4 rounded-xl border border-themed p-4">
                  <div><p class="text-sm font-medium text-heading">{{ t('settings.notifyBilling') }}</p><p class="mt-0.5 text-xs text-muted">{{ t('settings.notifyBillingDesc') }}</p></div>
                  <app-switch-toggle [checked]="notifyBilling()" (change)="notifyBilling.set($event)" />
                </div>
                <div class="flex items-start justify-between gap-4 rounded-xl border border-themed p-4">
                  <div><p class="text-sm font-medium text-heading">{{ t('settings.notifyDigest') }}</p><p class="mt-0.5 text-xs text-muted">{{ t('settings.notifyDigestDesc') }}</p></div>
                  <app-switch-toggle [checked]="notifyDigest()" (change)="notifyDigest.set($event)" />
                </div>
                <button type="button" (click)="saved(t)" class="h-11 rounded-lg bg-brand-500 px-6 text-sm font-semibold text-white transition hover:bg-brand-600">{{ t('common.save') }}</button>
              </div>
            }
          }
        </app-tabs>
      </div>
    </div>
  `,
})
export class SettingsPageComponent {
  auth = inject(AuthService);
  ui = inject(UiService);
  private transloco = inject(TranslocoService);

  readonly input = 'focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body';
  readonly languages = LANGUAGES;
  readonly tab = signal(0);

  name = this.auth.user()?.name ?? '';
  email = this.auth.user()?.email ?? '';
  readonly autoplay = signal(true);
  readonly maturityFilter = signal(false);
  platformName = 'Streamly';
  supportEmail = 'suporte@streamly.com';
  readonly notifyNewTitles = signal(true);
  readonly notifyBilling = signal(true);
  readonly notifyDigest = signal(false);
  readonly activeLang = signal(this.transloco.getActiveLang());

  constructor() {
    usePageTitle('settings.title');
  }

  tabs(t: (k: string) => string): TabItem[] {
    return [
      { label: t('settings.tabProfile'), icon: 'user' },
      { label: t('settings.tabPlatform'), icon: 'settings' },
      { label: t('settings.tabNotifications'), icon: 'bell' },
    ];
  }

  changeLang(code: string) {
    this.transloco.setActiveLang(code);
    this.activeLang.set(code);
    try {
      localStorage.setItem('lang', code);
    } catch {}
  }

  saveProfile(t: (k: string) => string) {
    this.auth.updateProfile({ name: this.name, email: this.email });
    this.ui.notifySuccess(t('settings.saved'));
  }
  saved(t: (k: string) => string) {
    this.ui.notifySuccess(t('settings.saved'));
  }
}
