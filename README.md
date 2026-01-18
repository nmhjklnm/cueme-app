# CueMe App

Desktop application for CueStack - Human Agent Protocol collaboration console.

## Overview

CueMe App is an Electron-based desktop application that provides a native desktop experience for managing Human Agent Protocol (HAP) interactions. It automatically manages the `cue-console` server internally, providing a seamless one-click experience across multiple platforms (Windows, macOS, Linux).

## Features

- **All-in-One Desktop Application**: No need to manually start `cue-console` - it's managed automatically
- **Native Desktop Experience**: Full desktop integration with native menus and system tray
- **System Tray Integration**: Quick access from your system tray, runs in background
- **Cross-Platform**: Supports Windows, macOS, and Linux
- **Automatic Process Management**: Starts and stops `cue-console` server automatically
- **Secure Architecture**: Built with Electron security best practices
  - Context isolation enabled
  - Node integration disabled in renderer
  - Sandboxed renderer process
  - Strict Content Security Policy
- **Auto-Update Ready**: Configured for future auto-update support

## Prerequisites

**None!** The application bundles `cue-console` as a dependency. Just install and run.

## Installation

### From Source

1. Clone the repository:
```bash
git clone https://github.com/nmhjklnm/cueme-app.git
cd cueme-app
```

2. Install dependencies:
```bash
npm install
```

3. Run the application:
```bash
npm start
```

## Development

### Running in Development Mode

```bash
npm run dev
```

This will open the application with DevTools enabled.

### Building

Build for all platforms:
```bash
npm run build
```

Build for specific platforms:
```bash
npm run build:mac    # macOS
npm run build:win    # Windows
npm run build:linux  # Linux
```

Built applications will be in the `dist/` directory.

## Architecture

### Application Design

CueMe App uses a **managed subprocess architecture**:

```
┌─────────────────────────────────────────┐
│  Electron Main Process                  │
│  ├─ Window Management                   │
│  ├─ System Tray                         │
│  ├─ Native Menus                        │
│  ├─ Process Manager                     │
│  │  └─ Spawns & Manages cue-console    │
│  └─ Loads → http://localhost:3442      │
└─────────────────────────────────────────┘
              ↓ (spawns)
┌─────────────────────────────────────────┐
│  cue-console Process (Node.js)          │
│  ├─ Next.js Server (Port 3442)         │
│  ├─ SQLite Database Operations          │
│  ├─ WebSocket Communication             │
│  └─ HAP Protocol Implementation         │
└─────────────────────────────────────────┘
```

### Key Features

1. **Automatic Lifecycle Management**
   - Checks if cue-console is already running
   - Spawns cue-console process if needed
   - Monitors process health
   - Gracefully terminates on app exit

2. **Startup Sequence**
   - App starts → Check port 3442
   - If not available → Start cue-console process
   - Wait for server ready (max 30 seconds)
   - Load UI in Electron window

3. **Graceful Shutdown**
   - User quits app → Send SIGTERM to cue-console
   - Clean process termination
   - No orphaned processes

### Security Implementation

Following Electron security best practices:

- **Context Isolation**: Enabled to prevent renderer process from accessing Node.js APIs
- **Preload Script**: Secure bridge between main and renderer processes
- **Content Security Policy**: Strict CSP to prevent XSS attacks
- **Sandboxing**: Renderer process runs in a sandbox
- **External Link Handling**: All external links open in default browser

### Process Architecture

- **Main Process** (`src/main/index.js`): Manages application lifecycle, cue-console process, window creation, and native OS integration
- **Preload Script** (`src/main/preload.js`): Secure API exposure to renderer
- **Renderer Process** (`src/renderer/`): Loads and displays the cue-console interface
- **cue-console Process**: Managed subprocess running the Next.js server

### IPC Communication

The app uses Electron's IPC for secure communication:

- `get-db-path`: Returns the SQLite database path (`~/.cue/cue.db`)
- `check-db-exists`: Checks if the database file exists
- `get-app-info`: Returns application metadata

## Configuration

### Database Location

The app uses the same SQLite database as `cue-console`:
- Path: `~/.cue/cue.db`
- Shared with `cueme` command and `cue-console`

### Console URL

Default: `http://localhost:3442`

To change the console URL, modify the `CONSOLE_URL` constant in:
- `src/main/index.js`
- `src/renderer/renderer.js`

## Native Features

### Menu Bar

- **File**: Reload, Quit
- **Edit**: Standard editing operations
- **View**: Zoom controls, fullscreen
- **Window**: Minimize, close
- **Help**: Documentation, issue reporting

### System Tray

- Click to show/hide window
- Right-click for context menu
- Persistent in background

## Troubleshooting

### Application Won't Start

If the app fails to start:

1. **Check if port 3442 is already in use**:
   ```bash
   lsof -i :3442  # macOS/Linux
   netstat -ano | findstr :3442  # Windows
   ```

2. **Check console logs**: Run the app from terminal to see error messages:
   ```bash
   npm start
   ```

3. **Verify cue-console dependency is installed**:
   ```bash
   npm install
   ```

### Console Not Loading

If the app window shows "Waiting for cue-console...":

1. The cue-console process may have failed to start
2. Check the terminal output for error messages
3. Try manually starting cue-console to diagnose:
   ```bash
   npx cue-console start
   ```

### Database Not Found

If the database warning appears:

1. Run `cueme join <runtime>` to initialize the database
2. Check that `~/.cue/cue.db` exists
3. The database will be created automatically on first use

### Process Not Terminating

If cue-console process doesn't stop when quitting:

1. Manually kill the process:
   ```bash
   pkill -f cue-console
   ```

2. Check for orphaned processes:
   ```bash
   ps aux | grep cue-console
   ```

## Related Projects

- [cue-stack](https://github.com/nmhjklnm/cue-stack) - Main repository
- [cue-console](https://github.com/nmhjklnm/cue-console) - Web UI
- [cue-command](https://github.com/nmhjklnm/cue-command) - CLI tool
- [cue-mcp](https://github.com/nmhjklnm/cue-mcp) - MCP server

## License

Apache-2.0

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for contribution guidelines.
