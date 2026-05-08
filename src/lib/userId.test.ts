import { beforeEach, describe, expect, it } from 'vitest';
import { getUserId } from './userId';

const KEY = 'calorie_tracker_user_id';

describe('getUserId', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('returns the stored UUID when one exists', () => {
    localStorage.setItem(KEY, '11111111-1111-1111-1111-111111111111');
    expect(getUserId()).toBe('11111111-1111-1111-1111-111111111111');
  });

  it('creates and persists a UUID when none exists', () => {
    expect(localStorage.getItem(KEY)).toBeNull();
    const id = getUserId();
    expect(id).toMatch(/^[0-9a-f-]{36}$/);
    expect(localStorage.getItem(KEY)).toBe(id);
  });

  it('returns the same UUID on repeated calls', () => {
    const a = getUserId();
    const b = getUserId();
    expect(a).toBe(b);
  });
});
