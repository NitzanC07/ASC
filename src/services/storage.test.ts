// @vitest-environment jsdom

import { beforeEach, describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, STORAGE_KEY, loadSettings, saveSettings } from './storage';

describe('settings storage', () => {
  beforeEach(() => localStorage.clear());

  it('loads defaults when no saved settings exist', () => {
    expect(loadSettings()).toEqual(DEFAULT_SETTINGS);
  });

  it('loads and preserves valid saved settings', () => {
    const settings = { ...DEFAULT_SETTINGS, question: 'מה נבחר?' };
    expect(saveSettings(settings)).toBe(true);
    expect(loadSettings()).toEqual(settings);
  });

  it('rejects settings larger than the safe payload limit', () => {
    const settings = { ...DEFAULT_SETTINGS, question: 'x'.repeat(4 * 1024 * 1024) };
    expect(saveSettings(settings)).toBe(false);
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });
});
