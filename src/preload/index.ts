import { contextBridge, ipcRenderer } from 'electron';
import { IPC_CHANNELS, WindowApi } from '../shared/ipc';
import { AppConfig, HotkeyStatus, MonitorInfo, OsdPayload } from '../shared/types';

function subscribe<T>(channel: string, cb: (payload: T) => void): () => void {
  const listener = (_event: Electron.IpcRendererEvent, payload: T) => cb(payload);
  ipcRenderer.on(channel, listener);
  return () => {
    ipcRenderer.removeListener(channel, listener);
  };
}

const api: WindowApi = {
  getMonitors: () => ipcRenderer.invoke(IPC_CHANNELS.GET_MONITORS),
  refreshMonitors: () => ipcRenderer.invoke(IPC_CHANNELS.REFRESH_MONITORS),
  switchInput: (monitorId, inputCode, vcpCode, inputLabel) =>
    ipcRenderer.invoke(IPC_CHANNELS.SWITCH_INPUT, monitorId, inputCode, vcpCode, inputLabel),
  triggerCycle: (cycleId) => ipcRenderer.invoke(IPC_CHANNELS.TRIGGER_CYCLE, cycleId),
  triggerScene: (sceneId) => ipcRenderer.invoke(IPC_CHANNELS.TRIGGER_SCENE, sceneId),
  getConfig: () => ipcRenderer.invoke(IPC_CHANNELS.GET_CONFIG),
  saveConfig: (next: AppConfig) => ipcRenderer.invoke(IPC_CHANNELS.SAVE_CONFIG, next),
  exportConfig: () => ipcRenderer.invoke(IPC_CHANNELS.EXPORT_CONFIG),
  importConfig: (jsonText: string) => ipcRenderer.invoke(IPC_CHANNELS.IMPORT_CONFIG, jsonText),
  getHotkeyStatuses: () => ipcRenderer.invoke(IPC_CHANNELS.GET_HOTKEY_STATUSES),
  testOsd: () => ipcRenderer.invoke(IPC_CHANNELS.TEST_OSD),
  getAppInfo: () => ipcRenderer.invoke(IPC_CHANNELS.GET_APP_INFO),
  onMonitorsUpdated: (cb: (monitors: MonitorInfo[]) => void) =>
    subscribe(IPC_CHANNELS.MONITORS_UPDATED, cb),
  onConfigUpdated: (cb: (config: AppConfig) => void) =>
    subscribe(IPC_CHANNELS.CONFIG_UPDATED, cb),
  onHotkeyStatusesUpdated: (cb: (statuses: HotkeyStatus[]) => void) =>
    subscribe(IPC_CHANNELS.HOTKEY_STATUSES_UPDATED, cb),
  onShowOsd: (cb: (payload: OsdPayload) => void) =>
    subscribe(IPC_CHANNELS.SHOW_OSD, cb),
};

contextBridge.exposeInMainWorld('api', api);
