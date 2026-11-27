import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { AbstractControl } from '@angular/forms';

/**
 * Reactive-Forms field wrapper: renders a label, the projected control and a
 * validation message. The caller supplies the control via [control] and the
 * actual <input>/<select>/<textarea> through content projection so any control
 * (with formControlName) can reuse the same styling and error handling.
 */
@Component({
  selector: 'app-form-field',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-1.5">
      @if (label) {
        <label [attr.for]="for" class="block text-sm font-medium text-heading">{{ label }}</label>
      }
      <ng-content />
      @if (hasError) {
        <p class="text-xs text-error-500">{{ error }}</p>
      } @else if (hint) {
        <p class="text-xs text-muted">{{ hint }}</p>
      }
    </div>
  `,
})
export class FormFieldComponent {
  @Input() label?: string;
  @Input() for?: string;
  @Input() hint?: string;
  @Input() control?: AbstractControl | null;
  /** error message to display when the control is invalid + touched */
  @Input() error = '';

  get hasError(): boolean {
    return Boolean(this.error && this.control && this.control.invalid && (this.control.touched || this.control.dirty));
  }
}

/** Shared control classes for inputs/selects/textareas across forms. */
export const CONTROL_BASE =
  'focus-ring w-full rounded-lg border bg-transparent px-3.5 py-2.5 text-sm text-body placeholder:text-muted disabled:opacity-50';

export function controlClass(invalid: boolean): string {
  return `${CONTROL_BASE} ${invalid ? 'border-error-500' : 'border-themed'}`;
}
