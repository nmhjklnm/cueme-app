# Assets

This directory contains application icons and images.

## Required Icons

For proper distribution, you need to provide the following icons:

### macOS
- `icon.icns` - macOS application icon (512x512 or higher)

### Windows
- `icon.ico` - Windows application icon (256x256 or higher)

### Linux
- `icon.png` - Linux application icon (512x512 PNG)

### System Tray
- `tray-icon.png` - System tray icon (16x16 or 32x32 PNG)

## Generating Icons

You can use tools like:
- [electron-icon-builder](https://www.npmjs.com/package/electron-icon-builder)
- [icon-gen](https://www.npmjs.com/package/icon-gen)
- Online converters

Example using electron-icon-builder:
```bash
npm install -g electron-icon-builder
electron-icon-builder --input=./source-icon.png --output=./assets
```

## Placeholder

Until proper icons are created, the application will use default Electron icons.
