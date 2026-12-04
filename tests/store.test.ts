import { describe, expect, it, vi } from 'vitest';

vi.mock('electron', () => ({
  app: {
    getPath: () => 'C:\\temp\\test-user-data',
  },
}));

import { createDefaultConfig, sanitizeConfig } from '../src/main/store';

describe('Config defaults and sanitization', () => {
  it('enables launchAtStartup and startMinimized by default', () => {
    const cfg = createDefaultConfig();
    expect(cfg.launchAtStartup).toBe(true);
    expect(cfg.startMinimized).toBe(true);
    expect(cfg.showOsd).toBe(true);
    expect(cfg.ddcRetries).toBeGreaterThanOrEqual(1);
  });

  it('sanitizes invalid or partial config objects safely', () => {
    const sanitized = sanitizeConfig({
      launchAtStartup: false,
      osdDurationMs: 999999,
      ddcRetries: 0,
    });
    expect(sanitized.launchAtStartup).toBe(false);
    expect(sanitized.osdDurationMs).toBe(2200);
    expect(sanitized.ddcRetries).toBe(2);
    expect(Array.isArray(sanitized.hotkeys)).toBe(true);
  });
});
