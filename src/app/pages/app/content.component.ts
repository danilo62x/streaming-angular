import { ChangeDetectionStrategy, Component, ViewChild, TemplateRef, computed, inject, signal, AfterViewInit, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle } from '@app/core/page-title';
import { CatalogService, type NewTitleInput } from '@app/core/services/catalog.service';
import { UiService } from '@app/core/services/ui.service';
import { getGenre } from '@app/data/mock';
import type { Title, TitleType, Maturity } from '@app/data/types';
import { formatRating } from '@app/lib/format';
import { DataTableComponent, type DataColumn } from '@app/components/ui/data-table.component';
import { ModalComponent } from '@app/components/ui/modal.component';
import { BadgeComponent } from '@app/components/ui/badge.component';
import { FormFieldComponent, controlClass } from '@app/components/ui/form-field.component';
import { IconComponent } from '@app/components/ui/icon-base.component';

const MATURITIES: Maturity[] = ['L', '10', '12', '14', '16', '18'];

@Component({
  selector: 'app-content-page',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslocoModule,
    DataTableComponent,
    ModalComponent,
    BadgeComponent,
    FormFieldComponent,
    IconComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div *transloco="let t" class="space-y-6">
      <header class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-heading">{{ t('content.title') }}</h1>
          <p class="mt-1 text-sm text-muted">{{ t('content.subtitle') }}</p>
        </div>
        <button type="button" (click)="openCreate()" class="flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-semibold text-white transition hover:bg-brand-600">
          <app-icon name="plus" [size]="18" /> {{ t('content.newTitle') }}
        </button>
      </header>

      <app-data-table [columns]="columns(t)" [data]="catalog.titles()" [pageSize]="10" />

      <app-modal [open]="modalOpen()" (close)="modalOpen.set(false)" [title]="editing() ? t('content.editTitle') : t('content.createTitle')" size="lg">
        <form [formGroup]="form" (ngSubmit)="submit()" class="space-y-4">
          <app-form-field [label]="t('content.form.name')" for="name" [control]="form.controls.name" [error]="form.controls.name.invalid && form.controls.name.touched ? t('auth.required') : ''">
            <input id="name" type="text" formControlName="name" [class]="cls(form.controls.name)" />
          </app-form-field>
          <div class="grid gap-4 sm:grid-cols-2">
            <app-form-field [label]="t('content.form.type')" for="type">
              <select id="type" formControlName="type" [class]="cls(form.controls.type)">
                <option value="movie">{{ t('common.movie') }}</option>
                <option value="series">{{ t('common.series') }}</option>
              </select>
            </app-form-field>
            <app-form-field [label]="t('content.form.genres')" for="genres">
              <input id="genres" type="text" formControlName="genres" placeholder="acao, drama" [class]="cls(form.controls.genres)" />
            </app-form-field>
          </div>
          <div class="grid gap-4 sm:grid-cols-3">
            <app-form-field [label]="t('content.form.year')" for="year">
              <input id="year" type="number" formControlName="year" [class]="cls(form.controls.year)" />
            </app-form-field>
            <app-form-field [label]="t('content.form.maturity')" for="maturity">
              <select id="maturity" formControlName="maturity" [class]="cls(form.controls.maturity)">
                @for (m of maturities; track m) { <option [value]="m">{{ m }}</option> }
              </select>
            </app-form-field>
            <app-form-field [label]="t('content.form.rating')" for="rating">
              <input id="rating" type="number" step="0.1" formControlName="rating" [class]="cls(form.controls.rating)" />
            </app-form-field>
          </div>
          @if (form.controls.type.value === 'movie') {
            <app-form-field [label]="t('content.form.runtime')" for="runtime">
              <input id="runtime" type="number" formControlName="runtime" [class]="cls(form.controls.runtime)" />
            </app-form-field>
          }
          <app-form-field [label]="t('content.form.tagline')" for="tagline">
            <input id="tagline" type="text" formControlName="tagline" [class]="cls(form.controls.tagline)" />
          </app-form-field>
          <app-form-field [label]="t('content.form.synopsis')" for="synopsis" [control]="form.controls.synopsis" [error]="form.controls.synopsis.invalid && form.controls.synopsis.touched ? t('auth.required') : ''">
            <textarea id="synopsis" rows="3" formControlName="synopsis" [class]="cls(form.controls.synopsis)"></textarea>
          </app-form-field>
          <app-form-field [label]="t('content.form.status')" for="status">
            <select id="status" formControlName="status" [class]="cls(form.controls.status)">
              <option value="draft">{{ t('common.draft') }}</option>
              <option value="published">{{ t('common.published') }}</option>
            </select>
          </app-form-field>

          <div class="flex justify-end gap-2 border-t border-themed pt-4">
            <button type="button" (click)="modalOpen.set(false)" class="h-10 rounded-lg border border-themed px-4 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">{{ t('common.cancel') }}</button>
            <button type="submit" class="h-10 rounded-lg bg-brand-500 px-5 text-sm font-semibold text-white hover:bg-brand-600">{{ editing() ? t('common.save') : t('common.create') }}</button>
          </div>
        </form>
      </app-modal>
    </div>

    <!-- cell templates -->
    <ng-template #nameTpl let-row>
      <div class="flex items-center gap-3">
        <img [src]="row.poster" alt="" class="h-12 w-9 rounded object-cover" />
        <div>
          <p class="font-medium text-heading">{{ row.name }}</p>
          <p class="text-xs text-muted">{{ row.director }}</p>
        </div>
      </div>
    </ng-template>
    <ng-template #typeTpl let-row>
      <app-badge color="gray" [icon]="row.type === 'series' ? 'tv' : 'film'">
        {{ row.type === 'series' ? ('common.series' | transloco) : ('common.movie' | transloco) }}
      </app-badge>
    </ng-template>
    <ng-template #genreTpl let-row>
      <span class="text-sm text-body">{{ genreLabel(row) }}</span>
    </ng-template>
    <ng-template #ratingTpl let-row>
      <span class="inline-flex items-center gap-1 font-medium text-warning-600">
        <app-icon name="star" [size]="13" class="fill-current" /> {{ rating(row.rating) }}
      </span>
    </ng-template>
    <ng-template #statusTpl let-row>
      <app-badge [color]="row.status === 'published' ? 'success' : 'gray'" [dot]="true">
        {{ row.status === 'published' ? ('common.published' | transloco) : ('common.draft' | transloco) }}
      </app-badge>
    </ng-template>
    <ng-template #actionsTpl let-row>
      <div class="flex items-center gap-1">
        <button type="button" (click)="togglePublish(row)" class="rounded-lg p-1.5 text-muted hover:bg-gray-100 hover:text-success-600 dark:hover:bg-gray-800" [title]="row.status === 'published' ? ('content.unpublish' | transloco) : ('content.publish' | transloco)">
          <app-icon [name]="row.status === 'published' ? 'eye-off' : 'eye'" [size]="16" />
        </button>
        <button type="button" (click)="openEdit(row)" class="rounded-lg p-1.5 text-muted hover:bg-gray-100 hover:text-brand-600 dark:hover:bg-gray-800" [title]="'common.edit' | transloco">
          <app-icon name="edit" [size]="16" />
        </button>
        <button type="button" (click)="remove(row)" class="rounded-lg p-1.5 text-muted hover:bg-gray-100 hover:text-error-600 dark:hover:bg-gray-800" [title]="'common.delete' | transloco">
          <app-icon name="trash" [size]="16" />
        </button>
      </div>
    </ng-template>
  `,
})
export class ContentPageComponent implements AfterViewInit {
  catalog = inject(CatalogService);
  private ui = inject(UiService);
  private fb = inject(FormBuilder);
  private transloco = inject(TranslocoService);
  private cdr = inject(ChangeDetectorRef);

  readonly maturities = MATURITIES;
  readonly modalOpen = signal(false);
  readonly editing = signal<Title | null>(null);

  @ViewChild('nameTpl', { static: true }) nameTpl!: TemplateRef<{ $implicit: Title }>;
  @ViewChild('typeTpl', { static: true }) typeTpl!: TemplateRef<{ $implicit: Title }>;
  @ViewChild('genreTpl', { static: true }) genreTpl!: TemplateRef<{ $implicit: Title }>;
  @ViewChild('ratingTpl', { static: true }) ratingTpl!: TemplateRef<{ $implicit: Title }>;
  @ViewChild('statusTpl', { static: true }) statusTpl!: TemplateRef<{ $implicit: Title }>;
  @ViewChild('actionsTpl', { static: true }) actionsTpl!: TemplateRef<{ $implicit: Title }>;

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required]],
    type: ['movie' as TitleType, [Validators.required]],
    genres: [''],
    year: [new Date().getFullYear(), [Validators.required, Validators.min(1900), Validators.max(2100)]],
    maturity: ['14' as Maturity],
    rating: [7.5, [Validators.required, Validators.min(0), Validators.max(10)]],
    runtime: [100],
    synopsis: ['', [Validators.required]],
    tagline: [''],
    status: ['draft' as Title['status']],
  });

  constructor() {
    usePageTitle('content.title');
  }

  ngAfterViewInit() {
    this.cdr.detectChanges();
  }

  cls(ctrl: { invalid: boolean; touched: boolean; dirty: boolean }) {
    return controlClass(ctrl.invalid && (ctrl.touched || ctrl.dirty));
  }

  rating(v: number) {
    return formatRating(v);
  }

  genreLabel(row: Title): string {
    return row.genres
      .map((g) => this.transloco.translate(`genres.${getGenre(g)?.key ?? g}`))
      .slice(0, 2)
      .join(', ');
  }

  columns(t: (k: string) => string): DataColumn<Title>[] {
    return [
      { id: 'name', header: t('content.colName'), accessor: (r) => r.name, cell: this.nameTpl },
      { id: 'type', header: t('content.colType'), accessor: (r) => r.type, cell: this.typeTpl },
      { id: 'genre', header: t('content.colGenre'), accessor: (r) => r.genres[0], cell: this.genreTpl, sortable: false },
      { id: 'year', header: t('content.colYear'), accessor: (r) => r.year },
      { id: 'rating', header: t('content.colRating'), accessor: (r) => r.rating, cell: this.ratingTpl },
      { id: 'status', header: t('content.colStatus'), accessor: (r) => r.status, cell: this.statusTpl },
      { id: 'actions', header: t('content.colActions'), cell: this.actionsTpl, sortable: false },
    ];
  }

  openCreate() {
    this.editing.set(null);
    this.form.reset({
      name: '',
      type: 'movie',
      genres: '',
      year: new Date().getFullYear(),
      maturity: '14',
      rating: 7.5,
      runtime: 100,
      synopsis: '',
      tagline: '',
      status: 'draft',
    });
    this.modalOpen.set(true);
  }

  openEdit(title: Title) {
    this.editing.set(title);
    this.form.reset({
      name: title.name,
      type: title.type,
      genres: title.genres.join(', '),
      year: title.year,
      maturity: title.maturity,
      rating: title.rating,
      runtime: title.runtime ?? 100,
      synopsis: title.synopsis,
      tagline: title.tagline,
      status: title.status,
    });
    this.modalOpen.set(true);
  }

  togglePublish(row: Title) {
    const published = row.status === 'published';
    this.catalog.publish(row.slug, !published);
    this.ui.notifySuccess(this.transloco.translate(published ? 'content.unpublishedToast' : 'content.publishedToast'));
  }

  remove(row: Title) {
    if (confirm(this.transloco.translate('content.confirmDelete'))) {
      this.catalog.removeTitle(row.slug);
      this.ui.notifySuccess(this.transloco.translate('content.removed'));
    }
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const input: NewTitleInput = {
      name: v.name,
      type: v.type,
      genres: v.genres.split(',').map((g) => g.trim()).filter(Boolean),
      year: Number(v.year),
      maturity: v.maturity,
      rating: Number(v.rating),
      runtime: Number(v.runtime),
      synopsis: v.synopsis,
      tagline: v.tagline,
      status: v.status,
    };
    const editing = this.editing();
    if (editing) {
      this.catalog.updateTitle(editing.slug, {
        ...input,
        runtime: input.type === 'movie' ? input.runtime : undefined,
      });
      this.ui.notifySuccess(this.transloco.translate('content.updated'));
    } else {
      this.catalog.addTitle(input);
      this.ui.notifySuccess(this.transloco.translate('content.created'));
    }
    this.modalOpen.set(false);
  }
}
