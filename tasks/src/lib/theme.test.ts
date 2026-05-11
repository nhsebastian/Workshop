import { describe, it, expect, beforeEach } from 'vitest';
import { loadTheme, saveTheme, applyTheme } from './theme';

describe('loadTheme', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('returns "light" when nothing is stored', () => {
    expect(loadTheme()).toBe('light');
  });

  it('returns "dark" when stored value is "dark"', () => {
    localStorage.setItem('theme:v1', 'dark');
    expect(loadTheme()).toBe('dark');
  });

  it('returns "light" when stored value is garbage', () => {
    localStorage.setItem('theme:v1', 'banana');
    expect(loadTheme()).toBe('light');
  });
});

describe('saveTheme', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('round-trips with loadTheme', () => {
    saveTheme('dark');
    expect(loadTheme()).toBe('dark');
    saveTheme('light');
    expect(loadTheme()).toBe('light');
  });
});

describe('applyTheme', () => {
  beforeEach(() => {
    document.documentElement.classList.remove('dark');
  });

  it('adds "dark" class on documentElement when theme is "dark"', () => {
    applyTheme('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('removes "dark" class when theme is "light"', () => {
    document.documentElement.classList.add('dark');
    applyTheme('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });
});
