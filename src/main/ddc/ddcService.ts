import { DEFAULT_VCP_INPUT_CODE, getInputOption } from '../../shared/inputs';
import { MonitorInfo, SwitchResult } from '../../shared/types';
import { DdcBackend } from './backend';
import { MacDdcBackend } from './macBackend';
import { MockDdcBackend } from './mockBackend';
import { WinDdcBackend } from './winBackend';
import { ConfigStore } from '../store';

export class DdcService {
  private readonly backend: DdcBackend;
  private readonly store: ConfigStore;
  private monitors: MonitorInfo[] = [];
  private queues = new Map<string, Promise<unknown>>();
  public readonly mockMode: boolean;

  constructor(store: ConfigStore) {
    this.store = store;
    this.mockMode = process.env.MOCK_DDC === '1';
    if (this.mockMode) {
      this.backend = new MockDdcBackend();
    } else if (process.platform === 'win32') {
      this.backend = new WinDdcBackend();
    } else if (process.platform === 'darwin') {
      this.backend = new MacDdcBackend();
    } else {
      this.backend = new MockDdcBackend();
    }
  }

  private enqueue<T>(monitorId: string, fn: () => Promise<T>): Promise<T> {
    const prev = this.queues.get(monitorId) ?? Promise.resolve();
    const next = prev.then(fn, fn);
    this.queues.set(monitorId, next.catch(() => undefined));
    return next;
  }

  public getCachedMonitors(): MonitorInfo[] {
    return this.applyAliases(this.monitors);
  }

  public async refreshMonitors(): Promise<MonitorInfo[]> {
    try {
      const list = await this.backend.listMonitors();
      this.monitors = list;
    } catch (err) {
      console.error('[ddcService] Failed to list monitors:', err);
      this.monitors = [];
    }
    return this.getCachedMonitors();
  }

  private applyAliases(list: MonitorInfo[]): MonitorInfo[] {
    const aliases = this.store.get().monitorAliases;
    return list.map((m) => ({
      ...m,
      name: aliases[m.id]?.trim() ? aliases[m.id].trim() : m.name,
    }));
  }

  public findMonitor(monitorId: string): MonitorInfo | undefined {
    return this.getCachedMonitors().find((m) => m.id === monitorId);
  }

  public async readCurrentInput(monitorId: string, vcpCode = DEFAULT_VCP_INPUT_CODE): Promise<number | null> {
    const mon = this.findMonitor(monitorId);
    if (!mon) return null;
    return this.enqueue(monitorId, () => this.backend.getVcp(mon, vcpCode));
  }

  public async switchInput(
    monitorId: string,
    inputCode: number,
    vcpCode = DEFAULT_VCP_INPUT_CODE,
    customLabel?: string,
  ): Promise<SwitchResult> {
    const mon = this.findMonitor(monitorId) ?? (await this.refreshMonitors()).find((m) => m.id === monitorId);
    const inputInfo = getInputOption(inputCode);
    const label = customLabel?.trim() || inputInfo.label;

    if (!mon) {
      return {
        ok: false,
        monitorId,
        monitorName: monitorId,
        inputCode,
        inputLabel: label,
        error: 'Monitor not connected',
      };
    }

    const cfg = this.store.get();
    return this.enqueue(monitorId, async () => {
      const res = await this.backend.setVcp(
        mon,
        vcpCode,
        inputCode,
        cfg.ddcRetries,
        cfg.ddcRetryDelayMs,
      );
      if (res.ok && vcpCode === DEFAULT_VCP_INPUT_CODE) {
        const raw = this.monitors.find((item) => item.id === monitorId);
        if (raw) {
          raw.currentInput = inputCode;
        }
      }
      return {
        ok: res.ok,
        monitorId: mon.id,
        monitorName: mon.name,
        inputCode,
        inputLabel: label,
        error: res.error,
      };
    });
  }
}
