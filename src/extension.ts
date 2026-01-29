import * as vscode from 'vscode';
import * as cp from 'child_process';
import * as path from 'path';

export function activate(context: vscode.ExtensionContext) {
    console.log('OpenCode Launcher extension is now active');

    const disposable = vscode.commands.registerCommand('opencode-launcher.launch', () => {
        // Get the current workspace folder
        let workspacePath: string | undefined;

        // Try to get the workspace folder from the active editor
        const activeEditor = vscode.window.activeTextEditor;
        if (activeEditor) {
            const fileUri = activeEditor.document.uri;
            const workspaceFolder = vscode.workspace.getWorkspaceFolder(fileUri);
            if (workspaceFolder) {
                workspacePath = workspaceFolder.uri.fsPath;
            }
        }

        // Fallback to the first workspace folder
        if (!workspacePath && vscode.workspace.workspaceFolders && vscode.workspace.workspaceFolders.length > 0) {
            workspacePath = vscode.workspace.workspaceFolders[0].uri.fsPath;
        }

        // If still no path, use the directory of the current file
        if (!workspacePath && activeEditor) {
            workspacePath = path.dirname(activeEditor.document.uri.fsPath);
        }

        if (!workspacePath) {
            vscode.window.showErrorMessage('No workspace or file is open. Please open a folder or file first.');
            return;
        }

        // Determine the platform and open a new terminal window with opencode
        const platform = process.platform;

        try {
            if (platform === 'win32') {
                // Windows: Open a new cmd/PowerShell window and run opencode
                // Using 'start' to open a new window, then cd to the directory and run opencode
                cp.spawn('cmd.exe', ['/c', 'start', 'cmd.exe', '/k', `cd /d "${workspacePath}" && opencode`], {
                    detached: true,
                    stdio: 'ignore'
                });
            } else if (platform === 'darwin') {
                // macOS: Open a new Terminal.app window
                const script = `
                    tell application "Terminal"
                        do script "cd '${workspacePath.replace(/'/g, "\\'")}' && opencode"
                        activate
                    end tell
                `;
                cp.spawn('osascript', ['-e', script], {
                    detached: true,
                    stdio: 'ignore'
                });
            } else {
                // Linux: Try common terminal emulators
                const terminals = [
                    { cmd: 'gnome-terminal', args: ['--', 'bash', '-c', `cd "${workspacePath}" && opencode; exec bash`] },
                    { cmd: 'konsole', args: ['--workdir', workspacePath, '-e', 'bash', '-c', 'opencode; exec bash'] },
                    { cmd: 'xfce4-terminal', args: ['--working-directory', workspacePath, '-e', 'bash -c "opencode; exec bash"'] },
                    { cmd: 'xterm', args: ['-e', `bash -c "cd '${workspacePath}' && opencode; exec bash"`] },
                    { cmd: 'alacritty', args: ['--working-directory', workspacePath, '-e', 'bash', '-c', 'opencode; exec bash'] },
                    { cmd: 'kitty', args: ['--directory', workspacePath, 'bash', '-c', 'opencode; exec bash'] },
                    { cmd: 'wezterm', args: ['start', '--cwd', workspacePath, '--', 'bash', '-c', 'opencode; exec bash'] }
                ];

                let launched = false;
                for (const terminal of terminals) {
                    try {
                        const result = cp.spawnSync('which', [terminal.cmd]);
                        if (result.status === 0) {
                            cp.spawn(terminal.cmd, terminal.args, {
                                detached: true,
                                stdio: 'ignore'
                            });
                            launched = true;
                            break;
                        }
                    } catch {
                        continue;
                    }
                }

                if (!launched) {
                    vscode.window.showErrorMessage('Could not find a supported terminal emulator. Please install gnome-terminal, konsole, xfce4-terminal, alacritty, kitty, wezterm, or xterm.');
                    return;
                }
            }

            vscode.window.showInformationMessage(`Launching OpenCode in: ${workspacePath}`);
        } catch (error) {
            vscode.window.showErrorMessage(`Failed to launch OpenCode: ${error}`);
        }
    });

    context.subscriptions.push(disposable);
}

export function deactivate() {}
