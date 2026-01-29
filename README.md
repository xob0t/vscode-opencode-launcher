# OpenCode Launcher

A VSCode extension that adds a button to open a new separate terminal window and run `opencode` in the currently opened workspace path.

## Features

- Adds a terminal icon button to the editor title bar
- Opens a **new, separate terminal window** (not a VSCode integrated terminal)
- Automatically navigates to the current workspace directory
- Runs the `opencode` command in that directory
- Cross-platform support (Windows, macOS, Linux)

## Usage

1. Open a folder/workspace in VSCode
2. Click the terminal icon ($(terminal)) in the editor title bar
3. A new terminal window will open with `opencode` running in your workspace directory

You can also use the Command Palette:
- Press `Ctrl+Shift+P` (or `Cmd+Shift+P` on macOS)
- Type "Launch OpenCode"
- Press Enter

## Installation

### From VSIX file

1. Build the extension (see below)
2. In VSCode, go to Extensions view (`Ctrl+Shift+X`)
3. Click the `...` menu at the top
4. Select "Install from VSIX..."
5. Choose the generated `.vsix` file

### Build from source

```bash
cd vscode-opencode-launcher
npm install
npm run compile
npm run package
```

This will generate a `.vsix` file you can install.

## Requirements

- `opencode` must be installed and available in your system PATH
- For Linux: One of these terminal emulators should be installed:
  - gnome-terminal
  - konsole
  - xfce4-terminal
  - alacritty
  - kitty
  - wezterm
  - xterm

## Platform-specific behavior

- **Windows**: Opens a new Command Prompt window
- **macOS**: Opens a new Terminal.app window
- **Linux**: Tries common terminal emulators in order (gnome-terminal, konsole, xfce4-terminal, alacritty, kitty, wezterm, xterm)

## License

MIT
