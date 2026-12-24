import { JsonPipe } from '@angular/common';
import { moduleMetadata } from '@storybook/angular-vite';
import { fn } from 'storybook/test';
import preview from '../../../.storybook/preview';
import { UiButton } from '../button/button';
import { UiCell } from './cell';
import { TableColumn, UiDataTable } from './data-table';

interface Order {
  id: string;
  customer: string;
  city: string;
  total: number;
  placedAt: Date;
  status: 'Paid' | 'Pending' | 'Refunded';
}

const CUSTOMERS = [
  'Ayşe Demir',
  'Mehmet Kaya',
  'Elif Şahin',
  'Can Yılmaz',
  'Zeynep Arslan',
  'Burak Çelik',
  'Deniz Koç',
];
const CITIES = ['İzmir', 'İstanbul', 'Ankara', 'Antalya', 'Bursa'];
const STATUSES: Order['status'][] = ['Paid', 'Pending', 'Paid', 'Refunded', 'Paid'];

const ORDERS: Order[] = Array.from({ length: 37 }, (_, i) => ({
  id: `ORD-${String(1001 + i)}`,
  customer: CUSTOMERS[(i * 3) % CUSTOMERS.length],
  city: CITIES[(i * 2) % CITIES.length],
  total: Math.round(((i * 7919) % 4800) + 120) + 0.5 * (i % 2),
  placedAt: new Date(2026, 10, 1 + ((i * 5) % 30)),
  status: STATUSES[i % STATUSES.length],
}));

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'TRY' });
const date = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

const COLUMNS: TableColumn<Order>[] = [
  { key: 'id', header: 'Order', sortable: true, width: '8rem' },
  { key: 'customer', header: 'Customer', sortable: true },
  { key: 'city', header: 'City', sortable: true },
  { key: 'placedAt', header: 'Placed', sortable: true, format: (v) => date.format(v as Date) },
  { key: 'status', header: 'Status', sortable: true },
  {
    key: 'total',
    header: 'Total',
    sortable: true,
    align: 'end',
    format: (v) => money.format(v as number),
  },
];

const meta = preview.meta({
  title: 'Components/Data table',
  component: UiDataTable,
  decorators: [moduleMetadata({ imports: [UiCell, UiButton, JsonPipe] })],
  parameters: {
    docs: {
      description: {
        component:
          'A table with client-side sorting and pagination. Click a sortable header (or Tab to it ' +
          'and press Enter) to sort ascending, descending, then back to the original order. ' +
          '`sort`, `pageIndex` and `pageSize` are two-way bindable; columns can format values ' +
          'or use an `<ng-template uiCell="key">` for custom content.',
      },
    },
  },
  args: {
    caption: 'Recent orders',
    hideCaption: false,
    columns: COLUMNS,
    data: ORDERS,
    loading: false,
    pageSize: 10,
    emptyText: 'No data to show.',
    sortChange: fn(),
    pageIndexChange: fn(),
    pageSizeChange: fn(),
  },
  argTypes: {
    columns: { control: false },
    data: { control: false },
    trackBy: { control: false },
    sort: { control: false },
    pageIndex: { control: false },
  },
  render: (args) => ({
    props: { ...args, trackById: (o: Order) => o.id },
    template: `
      <ui-data-table [caption]="caption" [hideCaption]="hideCaption" [columns]="columns" [data]="data"
        [loading]="loading" [pageSize]="pageSize" [emptyText]="emptyText" [trackBy]="trackById"
        (sortChange)="sortChange($event)" (pageIndexChange)="pageIndexChange($event)"
        (pageSizeChange)="pageSizeChange($event)" />
    `,
  }),
});

export const Default = meta.story();

export const Sorted = meta.story({
  name: 'Sorted by total',
  render: (args) => ({
    props: { ...args, sort: { key: 'total', direction: 'desc' }, trackById: (o: Order) => o.id },
    template: `
      <ui-data-table [caption]="caption" [columns]="columns" [data]="data" [(sort)]="sort"
        [pageSize]="5" [trackBy]="trackById" />
      <p style="font-size: 14px; color: #475467">sort = {{ sort | json }}</p>
    `,
  }),
});

export const CustomCells = meta.story({
  name: 'Custom cells',
  render: (args) => ({
    props: {
      ...args,
      columns: [...COLUMNS, { key: 'actions', header: 'Actions', align: 'end' }],
      trackById: (o: Order) => o.id,
      badge: {
        Paid: 'background: #dcfae6; color: #085d3a',
        Pending: 'background: #fef0c7; color: #93370d',
        Refunded: 'background: #f2f4f7; color: #344054',
      },
    },
    template: `
      <ui-data-table [caption]="caption" [columns]="columns" [data]="data" [pageSize]="5" [trackBy]="trackById">
        <ng-template uiCell="status" let-order>
          <span [style]="badge[order.status] + '; padding: 2px 8px; border-radius: 999px; font-weight: 500'">
            {{ order.status }}
          </span>
        </ng-template>
        <ng-template uiCell="actions" let-order>
          <button uiButton variant="ghost" size="sm" [attr.aria-label]="'View ' + order.id">View</button>
        </ng-template>
      </ui-data-table>
    `,
  }),
});

export const Loading = meta.story({
  args: { loading: true },
});

export const Empty = meta.story({
  args: { data: [], emptyText: 'No orders yet. New orders show up here.' },
});
