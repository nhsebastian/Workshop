import { describe, it, expect, afterEach } from 'vitest';
import { makeUser, deleteUser } from './testUtils';
import { createTask, listTasksForCoach, updateTask, deleteTask, listTasksForPlayer } from './tasks';

const cleanup: string[] = [];
afterEach(async () => {
  while (cleanup.length) await deleteUser(cleanup.pop()!).catch(() => {});
});

describe('tasks (coach)', () => {
  it('creates, lists, updates, and deletes a task', async () => {
    const coach = await makeUser('coach', 'Coach K');
    const player = await makeUser('player', 'Player One');
    cleanup.push(coach.userId, player.userId);

    const task = await createTask(coach.client, {
      title: 'Scrim review',
      description: 'Watch yesterday vods',
      due_date: '2026-05-20',
      priority: 'high',
      assignee_id: player.userId,
      created_by: coach.userId,
    });
    expect(task.id).toBeTruthy();
    expect(task.status).toBe('todo');

    const all = await listTasksForCoach(coach.client);
    expect(all.find(t => t.id === task.id)).toBeTruthy();

    const updated = await updateTask(coach.client, task.id, { priority: 'med' });
    expect(updated.priority).toBe('med');

    await deleteTask(coach.client, task.id);
    const after = await listTasksForCoach(coach.client);
    expect(after.find(t => t.id === task.id)).toBeFalsy();
  });
});

describe('tasks (player)', () => {
  it('lists only own tasks and updates only status', async () => {
    const coach = await makeUser('coach', 'Coach K');
    const p1 = await makeUser('player', 'Player One');
    const p2 = await makeUser('player', 'Player Two');
    cleanup.push(coach.userId, p1.userId, p2.userId);

    const t1 = await createTask(coach.client, {
      title: 'For P1', priority: 'med', assignee_id: p1.userId, created_by: coach.userId,
    });
    await createTask(coach.client, {
      title: 'For P2', priority: 'med', assignee_id: p2.userId, created_by: coach.userId,
    });

    const p1List = await listTasksForPlayer(p1.client);
    expect(p1List.length).toBe(1);
    expect(p1List[0].id).toBe(t1.id);

    const moved = await updateTask(p1.client, t1.id, { status: 'doing' });
    expect(moved.status).toBe('doing');
  });
});
