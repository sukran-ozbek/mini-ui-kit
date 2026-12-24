import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { UiCell } from './cell';
import { TableColumn, UiDataTable } from './data-table';
import { SortState } from './sort';

interface User {
  id: number;
  name: string;
  age: number;
}

const USERS: User[] = Array.from({ length: 12 }, (_, i) => ({
  id: i + 1,
  name: `User ${String.fromCharCode(76 - i)}`, // User L, User K, ... User A
  age: 20 + ((i * 7) % 30),
}));

@Component({
  imports: [UiDataTable, UiCell],
  template: `
    <ui-data-table
      caption="Users"
      [columns]="columns"
      [data]="data()"
      [loading]="loading()"
      [(sort)]="sort"
      [(pageIndex)]="page"
      [pageSize]="5"
      [trackBy]="trackById"
    >
      <ng-template uiCell="name" let-user>
        <strong class="name">{{ user.name }}</strong>
      </ng-template>
    </ui-data-table>
  `,
})
class Host {
  readonly columns: TableColumn<User>[] = [
    { key: 'name', header: 'Name', sortable: true },
    { key: 'age', header: 'Age', sortable: true, align: 'end' },
  ];
  readonly data = signal(USERS);
  readonly loading = signal(false);
  readonly sort = signal<SortState | null>(null);
  readonly page = signal(0);
  readonly trackById = (user: User) => user.id;
}

async function setup() {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const root: HTMLElement = fixture.nativeElement;
  const names = () => [...root.querySelectorAll('tbody .name')].map((el) => el.textContent);
  const button = (label: string) =>
    [...root.querySelectorAll<HTMLButtonElement>('button')].find(
      (b) => b.textContent?.includes(label) || b.getAttribute('aria-label') === label,
    )!;
  return { fixture, host: fixture.componentInstance, root, names, button };
}

describe('UiDataTable', () => {
  it('shows the first page with custom cell templates and the range', async () => {
    const { root, names } = await setup();

    expect(names()).toEqual(['User L', 'User K', 'User J', 'User I', 'User H']);
    expect(root.querySelector('caption')?.textContent?.trim()).toBe('Users');
    expect(root.querySelector('.ui-table__range')?.textContent).toBe('1–5 of 12');
  });

  it('sorts on header click and sets aria-sort, going back to page 1', async () => {
    const { fixture, host, root, names, button } = await setup();
    host.page.set(1);
    await fixture.whenStable();

    button('Name').click();
    await fixture.whenStable();
    const th = root.querySelector('th')!;
    expect(th.getAttribute('aria-sort')).toBe('ascending');
    expect(host.sort()).toEqual({ key: 'name', direction: 'asc' });
    expect(host.page()).toBe(0);
    expect(names()).toEqual(['User A', 'User B', 'User C', 'User D', 'User E']);

    button('Name').click();
    await fixture.whenStable();
    expect(th.getAttribute('aria-sort')).toBe('descending');
    expect(names()[0]).toBe('User L');
  });

  it('pages forward and back and disables the buttons at the ends', async () => {
    const { fixture, host, root, names, button } = await setup();

    expect(button('Previous page').disabled).toBe(true);
    button('Next page').click();
    button('Next page').click();
    await fixture.whenStable();

    expect(host.page()).toBe(2);
    expect(names()).toEqual(['User B', 'User A']);
    expect(root.querySelector('.ui-table__range')?.textContent).toBe('11–12 of 12');
    expect(button('Next page').disabled).toBe(true);

    host.data.set(USERS.slice(0, 3));
    await fixture.whenStable();
    expect(host.page()).toBe(0);
  });

  it('shows loading and empty states across all columns', async () => {
    const { fixture, host, root } = await setup();

    host.loading.set(true);
    await fixture.whenStable();
    expect(root.querySelector('table')?.getAttribute('aria-busy')).toBe('true');
    expect(root.querySelector('tbody td')?.textContent).toContain('Loading');
    expect(root.querySelector('tbody td')?.getAttribute('colspan')).toBe('2');

    host.loading.set(false);
    host.data.set([]);
    await fixture.whenStable();
    expect(root.querySelector('tbody td')?.textContent?.trim()).toBe('No data to show.');
    expect(root.querySelector('.ui-table__range')?.textContent).toBe('0 of 0');
  });
});
