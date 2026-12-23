import { afterEach, describe, expect, it, vi } from 'vitest';
import { formatDate, initials } from './storage';
import { readStorage, writeStorage } from '../services/storageService';

describe('browser storage helpers', () => {
  afterEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  it('round-trips persisted demo values', () => {
    writeStorage('demo', { role: 'student', saved: ['job-1'] });
    expect(readStorage('demo', null)).toEqual({ role: 'student', saved: ['job-1'] });
  });

  it('returns its fallback for invalid persisted JSON', () => {
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    window.localStorage.setItem('broken', '{');
    expect(readStorage('broken', [])).toEqual([]);
    expect(warning).toHaveBeenCalledOnce();
  });

  it('formats initials and dates for display', () => {
    expect(initials('Alex Morgan')).toBe('AM');
    expect(formatDate('2025-02-14', { month: 'short', day: 'numeric', timeZone: 'UTC' })).toBe('Feb 14');
  });
});
