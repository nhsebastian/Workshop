import { describe, it, expect, afterEach } from 'vitest';
import { makeUser, deleteUser } from './testUtils';
import { createTask } from './tasks';

const cleanup: string[] = [];
afterEach(async () => {
  while (cleanup.length) await deleteUser(cleanup.pop()!).catch(() => {});
});

describe('RLS', () => {
  it("player cannot read another player's task", async () => {
    const coach = await makeUser('coach', 'Coach K');
    const p1 = await makeUser('player', 'P1');
    const p2 = await makeUser('player', 'P2');
    cleanup.push(coach.userId, p1.userId, p2.userId);

    await createTask(coach.client, {
      title: 'For P1', priority: 'med', assignee_id: p1.userId, created_by: coach.userId,
    });

    const { data } = await p2.client.from('tasks').select('*');
    expect(data).toEqual([]);
  });

  it('player cannot update non-status fields on own task', async () => {
    const coach = await makeUser('coach', 'Coach K');
    const p1 = await makeUser('player', 'P1');
    cleanup.push(coach.userId, p1.userId);

    const t = await createTask(coach.client, {
      title: 'Original', priority: 'med', assignee_id: p1.userId, created_by: coach.userId,
    });

    const { error } = await p1.client
      .from('tasks').update({ title: 'Hacked' }).eq('id', t.id);
    expect(error).toBeTruthy();
    expect(error!.message).toMatch(/players may only update status/i);
  });

  it('player cannot insert a task', async () => {
    const coach = await makeUser('coach', 'Coach K');
    const p1 = await makeUser('player', 'P1');
    cleanup.push(coach.userId, p1.userId);

    const { error } = await p1.client.from('tasks').insert({
      title: 'sneaky', priority: 'low', assignee_id: p1.userId, created_by: p1.userId,
    });
    expect(error).toBeTruthy();
  });

  it('player cannot delete own task', async () => {
    const coach = await makeUser('coach', 'Coach K');
    const p1 = await makeUser('player', 'P1');
    cleanup.push(coach.userId, p1.userId);

    const t = await createTask(coach.client, {
      title: 'For P1', priority: 'med', assignee_id: p1.userId, created_by: coach.userId,
    });

    const { error: delErr } = await p1.client.from('tasks').delete().eq('id', t.id);
    // RLS blocks the row update silently for some operations; assert the row remains.
    const { data: still } = await coach.client.from('tasks').select('id').eq('id', t.id);
    expect(still!.length).toBe(1);
    // delErr may or may not be set depending on PostgREST version; the survival check above is the source of truth.
    void delErr;
  });
});
