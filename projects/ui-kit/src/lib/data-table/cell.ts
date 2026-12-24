import { Directive, inject, input, TemplateRef } from '@angular/core';

export interface CellContext<T> {
  /** The row. */
  $implicit: T;
  /** The cell value (from `column.value` or `row[column.key]`). */
  value: unknown;
}

/**
 * A custom template for one column of `ui-data-table`:
 *
 * ```html
 * <ui-data-table [columns]="columns" [data]="users">
 *   <ng-template uiCell="status" let-user>
 *     <span class="badge">{{ user.status }}</span>
 *   </ng-template>
 * </ui-data-table>
 * ```
 */
@Directive({ selector: 'ng-template[uiCell]' })
export class UiCell<T = any> {
  /** The `key` of the column this template renders. */
  readonly column = input.required<string>({ alias: 'uiCell' });
  readonly template = inject<TemplateRef<CellContext<T>>>(TemplateRef);

  static ngTemplateContextGuard<T>(_dir: UiCell<T>, ctx: unknown): ctx is CellContext<T> {
    return true;
  }
}
