# ScreenHIT — Screen Hotkey Input Toggle

Cross-platform **macOS & Windows** tray/menu-bar application to switch **DDC/CI monitor inputs** instantly via global hotkeys, cycle groups, and multi-monitor scenes.

🌐 **Product Site:** https://ngoohebi.github.io/ScreenHIT/  
📦 **Releases:** https://github.com/ngoohebi/ScreenHIT/releases

---

## Features

- **Menu Bar / System Tray First:** Quietly lives in the macOS Menu Bar or Windows System Tray with instant radio-button input switching.
- **Launch at Startup by Default:** Automatically starts minimized at OS login (`app.setLoginItemSettings` with `--minimized`) so your hotkeys work right after boot.
- **Per-Input Global Hotkeys:** Bind any global shortcut (e.g. `Ctrl+Alt+1` / `Cmd+Alt+1`) to jump straight to HDMI 1, DisplayPort 1, USB-C, etc.
- **Cycle / Toggle Hotkeys:** Press one shortcut to bounce between 2 or more chosen inputs on a monitor (e.g. MacBook USB-C ↔ Gaming PC DisplayPort).
- **Multi-Monitor Scenes:** Switch multiple displays at once with a single shortcut (e.g. "All Work" vs. "Gaming").
- **BetterDisplay-Style MCCS VCP `0x60` Catalog:** Built-in support for DisplayPort, HDMI, USB-C/Thunderbolt, DVI, VGA, Legacy Video, vendor quirks (`0xD0–0xD2` LG, `0x19` LG/Samsung, `0x1B` Dell/BenQ/Lenovo, `0x1C` ASUS/MSI, `0x01xx` 16-bit codes), plus custom VCP/hex entry.
- **Non-Intrusive OSD Toast:** Click-through floating glass pill confirms the target monitor and switched input.
- **Native DDC/CI Backends:**
  - **Windows:** Native C# helper (`ddc-win.exe`) calling `dxva2.dll` (`GetVCPFeatureAndVCPFeatureReply`, `SetVCPFeature`, `CapabilitiesRequestAndCapabilitiesReply`) — no extra drivers required.
  - **macOS:** Universal Objective-C helper (`ddc-mac`) supporting Apple Silicon (`IOAVServiceReadI2C` / `IOAVServiceWriteI2C`) and Intel (`IOI2CSendRequest`), with automatic fallback to `m1ddc` if present.

## Development

### Prerequisites
- Node.js 20+
- **Windows:** .NET Framework `csc.exe` (included on Windows 10/11)
- **macOS:** Xcode Command Line Tools (`clang`, `lipo`)

### Setup & Run

```bash
npm install
npm run build:icons

# Build native DDC/CI helper for your OS:
npm run build:native:win   # Windows
# or
npm run build:native:mac   # macOS

# Typecheck, test, and build:
npm run typecheck
npm test
npm run build
```

To run the Electron app in development with mock monitors (useful when testing UI without multiple physical monitors):

```bash
MOCK_DDC=1 npm run dev
```

### Packaging Installers

```bash
npm run dist:win   # Produces NSIS installer + portable .exe in release/
npm run dist:mac   # Produces universal .dmg in release/
```

## DDC/CI Compatibility Notes

1. Ensure **DDC/CI** is enabled in your monitor's physical OSD settings.
2. On Apple Silicon Macs, USB-C / DisplayPort connections generally provide full DDC/CI support; some base-model built-in HDMI ports restrict I2C access.
3. If a monitor ignores `0x1B` for USB-C, try `0x19`, `0x1A`, `0x1C`, or `0xD0`–`0xD2` from the Input Catalog, or inspect your monitor's reported `supportedInputs` on the **Monitors** tab.

## License

MIT
