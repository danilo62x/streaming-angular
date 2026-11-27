import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { IconComponent } from '@app/components/ui/icon-base.component';

/** Selectable genre / filter chip used in the catalog filter bar. */
@Component({
  selector: 'app-genre-pill',
  standalone: true,
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      type="button"
      (click)="pick.emit()"
      [class]="
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-sm font-medium transition ' +
        (active
          ? 'border-brand-500 bg-brand-500 text-white'
          : 'border-themed text-body hover:border-brand-300 hover:text-brand-600 dark:hover:text-brand-400')
      "
    >
      @if (icon) { <app-icon [name]="icon" [size]="14" /> }
      {{ label }}
    </button>
  `,
})
export class GenrePillComponent {
  @Input() label = '';
  @Input() icon?: string;
  @Input() active = false;
  @Output() pick = new EventEmitter<void>();
}
