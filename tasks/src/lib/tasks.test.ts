import { describe, it, expect, beforeEach } from 'vitest';
import {
  createTask,
  toggleDone,
  deleteTask,
  loadTasks,
  saveTasks,
  type Task,
} from './tasks';

const sample = (over: Partial<Task> = {}): Task => ({
  id: 't1',
  title: 'Aim drill',
  skill: 'aim',
  dueDate: '2026-05-12',
  done: false,
  createdAt: '2026-05-11T00:00:00.000Z',
  ...over,
});

describe('createTask', () => {
  it('appends a well-formed Task to the array', () => {
    const before: Task[] = [];
    const after = createTask(before, {
      title: 'Map awareness',
      skill: 'awareness',
      dueDate: '2026-05-13',
    });
    expect(after).toHaveLength(1);
    const t = after[0];
    expect(t.title).toBe('Map awareness');
    expect(t.skill).toBe('awareness');
    expect(t.dueDate).toBe('2026-05-13');
    expect(t.done).toBe(false);
    expect(typeof t.id).toBe('string');
    expect(t.id.length).toBeGreaterThan(0);
    expect(typeof t.createdAt).toBe('string');
    expect(before).toEqual([]);
  });
});

describe('toggleDone', () => {
  it('flips done on the matching task', () => {
    const list = [sample({ id: 'a' }), sample({ id: 'b', done: true })];
    const out = toggleDone(list, 'a');
    expect(out.find(t => t.id === 'a')?.done).toBe(true);
    expect(out.find(t => t.id === 'b')?.done).toBe(true);
  });

  it('is a no-op when id is missing', () => {
    const list = [sample({ id: 'a' })];
    const out = toggleDone(list, 'zzz');
    expect(out).toEqual(list);
  });
});

describe('deleteTask', () => {
  it('removes the matching task', () => {
    const list = [sample({ id: 'a' }), sample({ id: 'b' })];
    const out = deleteTask(list, 'a');
    expect(out.map(t => t.id)).toEqual(['b']);
  });

  it('is a no-op when id is missing', () => {
    const list = [sample({ id: 'a' })];
    const out = deleteTask(list, 'zzz');
    expect(out).toEqual(list);
  });
});

describe('loadTasks / saveTasks', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('loadTasks returns [] when nothing is stored', () => {
    expect(loadTasks()).toEqual([]);
  });

  it('round-trips a list of tasks unchanged', () => {
    const list = [sample({ id: 'a' }), sample({ id: 'b', done: true })];
    saveTasks(list);
    expect(loadTasks()).toEqual(list);
  });

  it('loadTasks returns [] when stored value is malformed', () => {
    localStorage.setItem('tasks:v1', 'not json');
    expect(loadTasks()).toEqual([]);
  });
});
