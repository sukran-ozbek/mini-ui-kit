import { compareValues, nextSort, sortRows } from './sort';

describe('sort helpers', () => {
  it('compares numbers, dates and text in natural order', () => {
    expect(compareValues(2, 10)).toBeLessThan(0);
    expect(compareValues(new Date(2026, 0, 2), new Date(2026, 0, 1))).toBeGreaterThan(0);
    expect(compareValues('item 2', 'item 10')).toBeLessThan(0);
    expect(compareValues('ayşe', 'Ayşe')).toBe(0);
  });

  it('cycles ascending, descending, then unsorted', () => {
    const asc = nextSort(null, 'name');
    const desc = nextSort(asc, 'name');
    expect(asc).toEqual({ key: 'name', direction: 'asc' });
    expect(desc).toEqual({ key: 'name', direction: 'desc' });
    expect(nextSort(desc, 'name')).toBeNull();
    expect(nextSort(desc, 'age')).toEqual({ key: 'age', direction: 'asc' });
  });

  it('sorts stably and keeps empty values last in both directions', () => {
    const rows = [
      { id: 1, score: 5 },
      { id: 2, score: null },
      { id: 3, score: 9 },
      { id: 4, score: 5 },
    ];
    const by = (direction: 'asc' | 'desc') =>
      sortRows(rows, { key: 'score', direction }, (row, key) => row[key as 'score']).map(
        (r) => r.id,
      );

    expect(by('asc')).toEqual([1, 4, 3, 2]);
    expect(by('desc')).toEqual([3, 1, 4, 2]);
    expect(sortRows(rows, null, () => 0)).not.toBe(rows);
  });
});
