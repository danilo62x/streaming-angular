import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle } from '@app/core/page-title';
import { AuthService, DEMO_CREDENTIALS } from '@app/core/services/auth.service';
import { UiService } from '@app/core/services/ui.service';
import { AuthShellComponent } from './auth-shell.component';
import { FormFieldComponent, controlClass } from '@app/components/ui/form-field.component';
import { IconComponent } from '@app/components/ui/icon-base.component';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, TranslocoModule, AuthShellComponent, FormFieldComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-auth-shell *transloco="let t" [title]="t('auth.loginTitle')" [subtitle]="t('auth.loginSubtitle')">
      <form [formGroup]="form" (ngSubmit)="submit()" class="space-y-4">
        <app-form-field [label]="t('auth.email')" for="email" [control]="form.controls.email" [error]="emailError(t)">
          <input id="email" type="email" formControlName="email" [placeholder]="t('auth.emailPlaceholder')" [class]="cls(form.controls.email)" />
        </app-form-field>
        <app-form-field [label]="t('auth.password')" for="password" [control]="form.controls.password" [error]="passwordError(t)">
          <div class="relative">
            <input id="password" [type]="showPw() ? 'text' : 'password'" formControlName="password" [placeholder]="t('auth.passwordPlaceholder')" [class]="cls(form.controls.password)" />
            <button type="button" (click)="showPw.set(!showPw())" class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
              <app-icon [name]="showPw() ? 'eye-off' : 'eye'" [size]="18" />
            </button>
          </div>
        </app-form-field>
        <button type="submit" [disabled]="submitting()" class="h-11 w-full rounded-lg bg-brand-500 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:opacity-60">
          {{ submitting() ? t('common.loading') : t('auth.signIn') }}
        </button>
      </form>

      <p class="mt-5 text-center text-sm text-muted">
        {{ t('auth.noAccount') }}
        <a routerLink="/registro" class="font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400">{{ t('auth.createOne') }}</a>
      </p>
    </app-auth-shell>
  `,
})
export class LoginPageComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private ui = inject(UiService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private transloco = inject(TranslocoService);

  readonly showPw = signal(false);
  readonly submitting = signal(false);

  readonly form = this.fb.nonNullable.group({
    email: [DEMO_CREDENTIALS.email, [Validators.required, Validators.email]],
    password: [DEMO_CREDENTIALS.password, [Validators.required, Validators.minLength(6)]],
  });

  constructor() {
    usePageTitle('auth.loginTitle');
  }

  cls(ctrl: { invalid: boolean; touched: boolean; dirty: boolean }) {
    return controlClass(ctrl.invalid && (ctrl.touched || ctrl.dirty));
  }

  emailError(t: (k: string) => string): string {
    const c = this.form.controls.email;
    if (c.hasError('required')) return t('auth.required');
    if (c.hasError('email')) return t('auth.invalidEmail');
    return '';
  }
  passwordError(t: (k: string) => string): string {
    const c = this.form.controls.password;
    if (c.hasError('required')) return t('auth.required');
    if (c.hasError('minlength')) return t('auth.minPassword');
    return '';
  }

  async submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.submitting.set(true);
    const { email, password } = this.form.getRawValue();
    const ok = await this.auth.login(email, password);
    this.submitting.set(false);
    if (ok) {
      this.ui.notifySuccess(this.transloco.translate('auth.welcome', { name: email.split('@')[0] }));
      const redirect = this.route.snapshot.queryParamMap.get('redirect') || '/app';
      this.router.navigateByUrl(redirect);
    }
  }
}
