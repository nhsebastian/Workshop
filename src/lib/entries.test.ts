import { describe, expect, it, vi } from 'vitest';
import { listToday, addEntry, removeEntry, type Entry } from './entries';

function makeFakeClient() {
  const calls: any[] = [];

  let rows: Entry[] = [];
  let insertedRow: Entry = {
    id: 'new-id',
    user_id: 'u',
    name: 'Apple',
    calories: 95,
    created_at: '2026-05-08T10:00:00Z',
  };

  const order = vi.fn(async () => ({ data: rows, error: null }));
  const gte = vi.fn(() => ({ order }));
  const eq = vi.fn(() => ({ gte, order }));
  const select = vi.fn(() => ({ eq, gte, order }));

  const insertSelect = vi.fn(async () => ({ data: [insertedRow], error: null }));
  const insert = vi.fn((row: any) => {
    calls.push({ insert: row });
    return { select: () => insertSelect() };
  });

  const deleteEq = vi.fn(async () => ({ error: null }));
  const del = vi.fn(() => ({
    eq: (col: string, val: string) => {
      calls.push({ delete: { col, val } });
      return deleteEq();
    },
  }));

  const from = vi.fn(() => ({ select, insert, delete: del }));

  return {
    client: { from } as any,
    setRows: (r: Entry[]) => {
      rows = r;
    },
    setInsertedRow: (r: Entry) => {
      insertedRow = r;
    },
    calls,
    spies: { from, select, eq, gte, order, insert, del },
  };
}

describe('listToday', () => {
  it('queries entries for the user since localDayStart, ordered by created_at desc', async () => {
    const fake = makeFakeClient();
    fake.setRows([
      {
        id: '1',
        user_id: 'u',
        name: 'Egg',
        calories: 70,
        created_at: '2026-05-08T08:00:00Z',
      },
    ]);
    const start = new Date('2026-05-08T00:00:00Z');
    const result = await listToday(fake.client, 'u', start);

    expect(fake.spies.from).toHaveBeenCalledWith('entries');
    expect(fake.spies.eq).toHaveBeenCalledWith('user_id', 'u');
    expect(fake.spies.gte).toHaveBeenCalledWith('created_at', start.toISOString());
    expect(fake.spies.order).toHaveBeenCalledWith('created_at', { ascending: false });
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('Egg');
  });
});

describe('addEntry', () => {
  it('inserts a row with user_id, name, and calories and returns the inserted row', async () => {
    const fake = makeFakeClient();
    fake.setInsertedRow({
      id: 'x',
      user_id: 'u',
      name: 'Banana',
      calories: 105,
      created_at: '2026-05-08T09:00:00Z',
    });
    const result = await addEntry(fake.client, 'u', 'Banana', 105);
    expect(fake.calls[0]).toEqual({
      insert: { user_id: 'u', name: 'Banana', calories: 105 },
    });
    expect(result.name).toBe('Banana');
    expect(result.id).toBe('x');
  });
});

describe('removeEntry', () => {
  it('deletes the row by id', async () => {
    const fake = makeFakeClient();
    await removeEntry(fake.client, 'row-1');
    expect(fake.calls[0]).toEqual({ delete: { col: 'id', val: 'row-1' } });
  });
});
