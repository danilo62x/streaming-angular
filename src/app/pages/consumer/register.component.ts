import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle } from '@app/core/page-title';
import { AuthService } from '@app/core/services/auth.service';
import { UiService } from '@app/core/services/ui.service';
import { AuthShellComponent } from './auth-shell.component';
import { FormFieldComponent, controlClass } from '@app/components/ui/form-field.component';

@Component({
  selector: 'app-register-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, TranslocoModule, AuthShellComponent, FormFieldComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-auth-shell *transloco="let t" [title]="t('auth.registerTitle')" [subtitle]="t('auth.registerSubtitle')">
      <form [formGroup]="form" (ngSubmit)="submit()" class="space-y-4">
        <app-form-field [label]="t('auth.name')" for="name" [control]="form.controls.name" [error]="reqError('name', t)">
          <input id="name" type="text" formControlName="name" [placeholder]="t('auth.namePlaceholder')" [class]="cls(form.controls.name)" />
        </app-form-field>
        <app-form-field [label]="t('auth.email')" for="email" [control]="form.controls.email" [error]="emailError(t)">
          <input id="email" type="email" formControlName="email" [placeholder]="t('auth.emailPlaceholder')" [class]="cls(form.controls.email)" />
        </app-form-field>
        <app-form-field [label]="t('auth.password')" for="password" [control]="form.controls.password" [error]="passwordError(t)">
          <input id="password" type="password" formControlName="password" [placeholder]="t('auth.passwordPlaceholder')" [class]="cls(form.controls.password)" />
        </app-form-field>
        <button type="submit" [disabled]="submitting()" class="h-11 w-full rounded-lg bg-brand-500 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:opacity-60">
          {{ submitting() ? t('common.loading') : t('auth.signUp') }}
        </button>
      </form>

      <p class="mt-5 text-center text-sm text-muted">
        {{ t('auth.hasAccount') }}
        <a routerLink="/login" class="font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400">{{ t('auth.doLogin') }}</a>
      </p>
    </app-auth-shell>
  `,
})
export class RegisterPageComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private ui = inject(UiService);
  private router = inject(Router);
  private transloco = inject(TranslocoService);

  readonly submitting = signal(false);

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  constructor() {
    usePageTitle('auth.registerTitle');
  }

  cls(ctrl: { invalid: boolean; touched: boolean; dirty: boolean }) {
    return controlClass(ctrl.invalid && (ctrl.touched || ctrl.dirty));
  }

  reqError(name: 'name', t: (k: string) => string): string {
    return this.form.controls[name].hasError('required') ? t('auth.required') : '';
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
    const { name, email, password } = this.form.getRawValue();
    const ok = await this.auth.register(name, email, password);
    this.submitting.set(false);
    if (ok) {
      this.ui.notifySuccess(this.transloco.translate('auth.welcome', { name }));
      this.router.navigateByUrl('/app');
    }
  }
}
