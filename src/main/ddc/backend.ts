import { MonitorInfo } from '../../shared/types';

export interface DdcBackend {
  listMonitors(): Promise<MonitorInfo[]>;
  getVcp(monitor: MonitorInfo, vcpCode: number): Promise<number | null>;
  setVcp(
    monitor: MonitorInfo,
    vcpCode: number,
    value: number,
    retries: number,
    delayMs: number,
  ): Promise<{ ok: boolean; error?: string }>;
}
