import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  effect,
  input,
  model,
  TemplateRef,
  untracked,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { CellContext, UiCell } from './cell';
import { nextSort, SortState, sortRows } from './sort';

export interface TableColumn<T> {
  /** Property of the row to show, or an id for a column with `value` or a `uiCell` template. */
  readonly key: string;
  readonly header: string;
  readonly sortable?: boolean;
  readonly align?: 'start' | 'center' | 'end';
  /** Width as any CSS length, for example `8rem` or `20%`. */
  readonly width?: string;
  // Method signatures (not arrow properties) keep `TableColumn<Order>` assignable where a
  // `TableColumn<object>` is expected, for example in Storybook args.
  /** Value used for display and sorting. Defaults to `row[key]`. */
  value?(row: T): unknown;
  /** Turns the value into display text, for example to format a date or an amount. */
  format?(value: unknown, row: T): string;
}

let nextId = 0;

/**
 * A data table with client-side sorting and pagination.
 *
 * - click a sortable header (or press Enter / Space on it) to sort ascending, descending, then
 *   back to the original order; the header carries `aria-sort`
 * - pagination with a page size picker and an announced "1–10 of 42" range
 * - `loading` and empty states, and `uiCell` templates for custom cells
 * - `sort`, `pageIndex` and `pageSize` are two-way bindable, so a parent can save or restore them
 */
@Component({
  selector: 'ui-data-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet],
  templateUrl: './data-table.html',
  styleUrl: './data-table.scss',
})
export class UiDataTable<T extends object> {
  readonly columns = input.required<readonly TableColumn<T>[]>();
  readonly data = input.required<readonly T[]>();
  /** Describes the table for screen readers. Shown above the table unless `hideCaption` is set. */
  readonly caption = input.required<string>();
  readonly hideCaption = input(false, { transform: booleanAttribute });
  readonly loading = input(false, { transform: booleanAttribute });
  readonly emptyText = input('No data to show.');
  readonly loadingText = input('Loading…');
  readonly pageSizeOptions = input<readonly number[]>([5, 10, 25, 50]);
  /** Used by `@for` to keep rows in place when the data changes. Defaults to the row itself. */
  readonly trackBy = input<(row: T) => unknown>((row) => row);

  readonly sort = model<SortState | null>(null);
  readonly pageSize = model(10);
  readonly pageIndex = model(0);

  private readonly cellTemplates = contentChildren(UiCell);

  protected readonly id = `ui-data-table-${nextId++}`;

  protected readonly templates = computed(() => {
    const map = new Map<string, TemplateRef<CellContext<T>>>();
    for (const cell of this.cellTemplates()) map.set(cell.column(), cell.template);
    return map;
  });

  protected readonly sortedRows = computed(() =>
    sortRows(this.data(), this.sort(), (row, key) => this.valueOf(row, key)),
  );

  protected readonly pageCount = computed(() =>
    Math.max(1, Math.ceil(this.sortedRows().length / this.pageSize())),
  );

  /** The page on screen, kept inside the range when the data or page size shrinks. */
  protected readonly currentPage = computed(() =>
    Math.min(Math.max(0, this.pageIndex()), this.pageCount() - 1),
  );

  protected readonly pageRows = computed(() => {
    const start = this.currentPage() * this.pageSize();
    return this.sortedRows().slice(start, start + this.pageSize());
  });

  protected readonly rangeText = computed(() => {
    const total = this.sortedRows().length;
    if (total === 0) return '0 of 0';
    const start = this.currentPage() * this.pageSize() + 1;
    const end = Math.min(total, start + this.pageSize() - 1);
    return `${start}–${end} of ${total}`;
  });

  /** Page size options, with the current size added if a parent set one that is not listed. */
  protected readonly sizeOptions = computed(() => {
    const options = new Set([...this.pageSizeOptions(), this.pageSize()]);
    return [...options].sort((a, b) => a - b);
  });

  constructor() {
    // Write the clamped page back, so a two-way bound pageIndex never points past the end.
    effect(() => {
      const page = this.currentPage();
      if (untracked(this.pageIndex) !== page) this.pageIndex.set(page);
    });
  }

  protected valueOf(row: T, key: string): unknown {
    const column = this.columns().find((c) => c.key === key);
    return column?.value ? column.value(row) : (row as Record<string, unknown>)[key];
  }

  protected display(row: T, column: TableColumn<T>): string {
    const value = column.value ? column.value(row) : (row as Record<string, unknown>)[column.key];
    if (column.format) return column.format(value, row);
    return value === null || value === undefined ? '' : String(value);
  }

  protected ariaSort(column: TableColumn<T>): 'ascending' | 'descending' | 'none' | null {
    if (!column.sortable) return null;
    const sort = this.sort();
    if (sort?.key !== column.key) return 'none';
    return sort.direction === 'asc' ? 'ascending' : 'descending';
  }

  protected toggleSort(column: TableColumn<T>): void {
    this.sort.set(nextSort(this.sort(), column.key));
    this.pageIndex.set(0);
  }

  protected goTo(page: number): void {
    this.pageIndex.set(Math.min(Math.max(0, page), this.pageCount() - 1));
  }

  protected changePageSize(event: Event): void {
    const size = Number((event.target as HTMLSelectElement).value);
    // Keep the first row on screen visible after the change.
    const firstRow = this.currentPage() * this.pageSize();
    this.pageSize.set(size);
    this.pageIndex.set(Math.floor(firstRow / size));
  }
}
