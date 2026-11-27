import {
  ChangeDetectionStrategy,
  Component,
  Input,
  TemplateRef,
  computed,
  signal,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslocoModule } from '@jsverse/transloco';
import {
  createAngularTable,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  type ColumnDef,
  type SortingState,
} from '@tanstack/angular-table';
import { IconComponent } from './icon-base.component';

/**
 * Column definition for the DataTable. `cell` is an optional template that
 * receives the row object as implicit context; otherwise the accessor value is
 * rendered as plain text.
 */
export interface DataColumn<T> {
  id: string;
  header: string;
  accessor?: (row: T) => unknown;
  cell?: TemplateRef<{ $implicit: T }>;
  sortable?: boolean;
}

/**
 * Generic data table built on TanStack Table v8 (@tanstack/angular-table) —
 * sorting, global filter and client-side pagination, styled with the
 * template's theme tokens.
 */
@Component({
  selector: 'app-data-table',
  standalone: true,
  imports: [NgTemplateOutlet, FormsModule, TranslocoModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div *transloco="let t" class="surface-card overflow-hidden rounded-xl border">
      @if (searchable) {
        <div class="flex items-center gap-2 border-b border-themed p-4">
          <div class="relative w-full max-w-xs">
            <span class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted">
              <app-icon name="search" [size]="16" />
            </span>
            <input
              [ngModel]="globalFilter()"
              (ngModelChange)="globalFilter.set($event)"
              [placeholder]="t('common.search')"
              class="focus-ring w-full rounded-lg border border-themed bg-transparent py-2 pr-3 pl-9 text-sm text-body"
            />
          </div>
        </div>
      }

      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead>
            @for (hg of table.getHeaderGroups(); track hg.id) {
              <tr class="border-b border-themed">
                @for (header of hg.headers; track header.id) {
                  <th class="px-5 py-3 font-medium text-muted">
                    <button
                      type="button"
                      [class]="header.column.getCanSort() ? 'flex items-center gap-1 cursor-pointer select-none' : 'flex items-center gap-1 cursor-default'"
                      (click)="header.column.getToggleSortingHandler()?.($event)"
                    >
                      {{ headerLabel(header.column.id) }}
                      @if (header.column.getIsSorted() === 'asc') { <app-icon name="arrow-up" [size]="14" /> }
                      @if (header.column.getIsSorted() === 'desc') { <app-icon name="arrow-down" [size]="14" /> }
                    </button>
                  </th>
                }
              </tr>
            }
          </thead>
          <tbody>
            @if (table.getRowModel().rows.length === 0) {
              <tr>
                <td [attr.colspan]="columns.length" class="px-5 py-10 text-center text-muted">
                  {{ t('common.noResults') }}
                </td>
              </tr>
            }
            @for (row of table.getRowModel().rows; track row.id) {
              <tr class="border-b border-themed last:border-0 hover:bg-gray-50 dark:hover:bg-white/5">
                @for (cell of row.getVisibleCells(); track cell.id) {
                  <td class="px-5 py-3 text-body">
                    @if (templateFor(cell.column.id); as tpl) {
                      <ng-container [ngTemplateOutlet]="tpl" [ngTemplateOutletContext]="{ $implicit: row.original }" />
                    } @else {
                      {{ cell.getValue() }}
                    }
                  </td>
                }
              </tr>
            }
          </tbody>
        </table>
      </div>

      <div class="flex flex-wrap items-center justify-between gap-3 border-t border-themed p-4 text-sm text-muted">
        <span>{{ rangeStart() }}–{{ rangeEnd() }} / {{ table.getFilteredRowModel().rows.length }}</span>
        <div class="flex items-center gap-1">
          <button
            type="button"
            (click)="table.previousPage()"
            [disabled]="!table.getCanPreviousPage()"
            class="focus-ring rounded-lg border border-themed px-3 py-1.5 disabled:opacity-40"
          >
            {{ t('common.previous') }}
          </button>
          <button
            type="button"
            (click)="table.nextPage()"
            [disabled]="!table.getCanNextPage()"
            class="focus-ring rounded-lg border border-themed px-3 py-1.5 disabled:opacity-40"
          >
            {{ t('common.next') }}
          </button>
        </div>
      </div>
    </div>
  `,
})
export class DataTableComponent<T> {
  @Input({ required: true })
  set columns(value: DataColumn<T>[]) {
    this._columns.set(value);
  }
  get columns(): DataColumn<T>[] {
    return this._columns();
  }

  @Input({ required: true })
  set data(value: T[]) {
    this._data.set(value);
  }

  @Input() pageSize = 10;
  @Input() searchable = true;

  private _columns = signal<DataColumn<T>[]>([]);
  private _data = signal<T[]>([]);
  readonly sorting = signal<SortingState>([]);
  readonly globalFilter = signal('');

  private readonly columnDefs = computed<ColumnDef<T, any>[]>(() =>
    this._columns().map((c) => ({
      id: c.id,
      accessorFn: c.accessor ?? (() => ''),
      enableSorting: c.sortable !== false && !!c.accessor,
    }))
  );

  readonly table = createAngularTable(() => ({
    data: this._data(),
    columns: this.columnDefs(),
    state: { sorting: this.sorting(), globalFilter: this.globalFilter() },
    onSortingChange: (updater) =>
      this.sorting.set(typeof updater === 'function' ? updater(this.sorting()) : updater),
    onGlobalFilterChange: (updater) =>
      this.globalFilter.set(typeof updater === 'function' ? updater(this.globalFilter()) : updater),
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: this.pageSize } },
  }));

  headerLabel(id: string): string {
    return this._columns().find((c) => c.id === id)?.header ?? '';
  }

  templateFor(id: string): TemplateRef<{ $implicit: T }> | null {
    return this._columns().find((c) => c.id === id)?.cell ?? null;
  }

  rangeStart(): number {
    const total = this.table.getFilteredRowModel().rows.length;
    if (total === 0) return 0;
    const s = this.table.getState().pagination;
    return s.pageIndex * s.pageSize + 1;
  }

  rangeEnd(): number {
    const s = this.table.getState().pagination;
    return Math.min((s.pageIndex + 1) * s.pageSize, this.table.getFilteredRowModel().rows.length);
  }
}
