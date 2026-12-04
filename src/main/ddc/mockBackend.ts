import { MonitorInfo } from '../../shared/types';
import { DdcBackend } from './backend';

export class MockDdcBackend implements DdcBackend {
  private monitors: MonitorInfo[] = [
    {
      index: 0,
      id: 'mock-asus-pg32ucdm',
      name: 'ASUS ROG Swift OLED PG32UCDM (Demo)',
      deviceName: '\\\\.\\DISPLAY1',
      isPrimary: true,
      ddcSupported: true,
      currentInput: 0x0f,
      capabilities: '(prot(monitor)type(lcd)vcp(10 12 60(0F 11 12 1A) D6(01 04)))',
      supportedInputs: [0x0f, 0x11, 0x12, 0x1a],
    },
    {
      index: 1,
      id: 'mock-benq-pd3225u',
      name: 'BenQ PD3225U (Demo)',
      deviceName: '\\\\.\\DISPLAY2',
      isPrimary: false,
      ddcSupported: true,
      currentInput: 0x11,
      capabilities: '(prot(monitor)type(lcd)vcp(10 12 60(0F 11 12 1B) D6(01 04)))',
      supportedInputs: [0x0f, 0x11, 0x12, 0x1b],
    },
  ];

  async listMonitors(): Promise<MonitorInfo[]> {
    return structuredClone(this.monitors);
  }

  async getVcp(monitor: MonitorInfo, vcpCode: number): Promise<number | null> {
    if (vcpCode !== 0x60) return null;
    const found = this.monitors.find((m) => m.id === monitor.id);
    return found?.currentInput ?? null;
  }

  async setVcp(
    monitor: MonitorInfo,
    vcpCode: number,
    value: number,
  ): Promise<{ ok: boolean; error?: string }> {
    const found = this.monitors.find((m) => m.id === monitor.id);
    if (!found) {
      return { ok: false, error: 'Mock monitor not found' };
    }
    if (vcpCode === 0x60) {
      found.currentInput = value;
    }
    return { ok: true };
  }
}
