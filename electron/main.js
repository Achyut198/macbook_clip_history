import { app, BrowserWindow, ipcMain, clipboard, globalShortcut, screen, systemPreferences } from 'electron'
import path from 'path'
import { fileURLToPath } from 'url'
import { exec, execSync } from 'child_process'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const VITE_DEV_SERVER_URL = process.env.VITE_DEV_SERVER_URL

let mainWindow = null
let clipboardHistory = []
let previousClipboardText = ''
let isPasting = false
let lastNonElectronApp = '' // Continuously tracked
let navShortcutsRegistered = false
let windowReady = false

// Safe send
function safeSend(channel, data) {
    if (!windowReady || !mainWindow || mainWindow.isDestroyed()) return
    const wc = mainWindow.webContents
    if (!wc || wc.isDestroyed()) return
    try { wc.send(channel, data) } catch (e) { /* ignore */ }
}

// Continuously poll the frontmost app in background (every 300ms)
// This ensures we always have the LAST non-Electron app stored
function startAppTracking() {
    setInterval(() => {
        if (isPasting) return // Don't track during paste
        try {
            const raw = execSync('lsappinfo info -only name `lsappinfo front`', {
                timeout: 500, encoding: 'utf-8'
            }).trim()
            const match = raw.match(/"LSDisplayName"\s*=\s*"(.+)"/)
            if (match && match[1] && match[1] !== 'Electron' && match[1] !== 'copy_clip') {
                lastNonElectronApp = match[1]
            }
        } catch (e) { /* ignore */ }
    }, 300)
}

function registerNavShortcuts() {
    if (navShortcutsRegistered) return
    navShortcutsRegistered = true
    try {
        globalShortcut.register('Up', () => safeSend('nav-key', 'up'))
        globalShortcut.register('Down', () => safeSend('nav-key', 'down'))
        globalShortcut.register('Return', () => safeSend('nav-key', 'enter'))
        globalShortcut.register('Escape', () => hideWindow())
    } catch (e) { /* ignore */ }
}

function unregisterNavShortcuts() {
    if (!navShortcutsRegistered) return
    navShortcutsRegistered = false
    try {
        globalShortcut.unregister('Up')
        globalShortcut.unregister('Down')
        globalShortcut.unregister('Return')
        globalShortcut.unregister('Escape')
    } catch (e) { /* ignore */ }
}

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 400,
        height: 600,
        show: false,
        frame: false,
        transparent: true,
        resizable: false,
        skipTaskbar: true,
        alwaysOnTop: true,
        webPreferences: {
            preload: path.join(__dirname, '..', 'electron', 'preload.cjs'),
            nodeIntegration: false,
            contextIsolation: true,
        },
    })

    mainWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true })

    if (VITE_DEV_SERVER_URL) {
        mainWindow.loadURL(VITE_DEV_SERVER_URL)
    } else {
        mainWindow.loadFile(path.join(__dirname, '../dist/index.html'))
    }

    mainWindow.webContents.on('did-finish-load', () => { windowReady = true })
    mainWindow.webContents.on('did-start-loading', () => { windowReady = false })

    mainWindow.on('blur', () => {
        if (!isPasting) hideWindow()
    })
}

function hideWindow() {
    if (mainWindow && mainWindow.isVisible()) {
        mainWindow.hide()
        unregisterNavShortcuts()
    }
}

function toggleWindow() {
    if (mainWindow.isVisible()) {
        hideWindow()
    } else {
        console.log("Opening clipboard. Target app:", lastNonElectronApp)

        const point = screen.getCursorScreenPoint()
        const display = screen.getDisplayNearestPoint(point)
        const W = 400, H = 600
        let x = point.x + 10, y = point.y + 10
        if (x + W > display.bounds.x + display.bounds.width) x = point.x - W - 10
        if (y + H > display.bounds.y + display.bounds.height) y = point.y - H - 10

        mainWindow.setPosition(Math.round(x), Math.round(y))
        mainWindow.showInactive()
        registerNavShortcuts()
        safeSend('clipboard-update', clipboardHistory)
    }
}

function startClipboardPolling() {
    previousClipboardText = clipboard.readText() || ''
    setInterval(() => {
        const text = clipboard.readText()
        if (text !== undefined && text !== previousClipboardText && text.trim() !== '') {
            previousClipboardText = text
            if (clipboardHistory.length === 0 || clipboardHistory[0].text !== text) {
                clipboardHistory.unshift({ id: Date.now().toString(), text, timestamp: Date.now() })
                if (clipboardHistory.length > 50) clipboardHistory.pop()
                safeSend('clipboard-update', clipboardHistory)
            }
        }
    }, 500)
}

app.whenReady().then(() => {
    if (app.dock) app.dock.hide()

    // Check accessibility on startup
    const trusted = systemPreferences.isTrustedAccessibilityClient(true)
    console.log("Accessibility trusted:", trusted)

    createWindow()
    startClipboardPolling()
    startAppTracking() // Continuously track frontmost app

    globalShortcut.register('CommandOrControl+Shift+V', () => toggleWindow())

    ipcMain.handle('get-clipboard-history', () => clipboardHistory)

    ipcMain.on('paste-item', (event, itemText) => {
        const targetApp = lastNonElectronApp
        console.log("Paste:", itemText.substring(0, 30), "-> target:", targetApp)

        isPasting = true
        unregisterNavShortcuts()

        clipboard.writeText(itemText)
        previousClipboardText = itemText
        mainWindow.hide()

        setTimeout(() => {
            let cmd
            if (targetApp) {
                cmd = `osascript -e 'tell application "${targetApp}" to activate' -e 'delay 0.2' -e 'tell application "System Events" to keystroke "v" using command down'`
            } else {
                cmd = `osascript -e 'tell application "System Events" to keystroke "v" using command down'`
            }

            console.log("Running:", cmd)
            exec(cmd, (error, stdout, stderr) => {
                isPasting = false
                if (error) {
                    console.error("Paste failed:", error.message, stderr)
                } else {
                    console.log("Pasted into:", targetApp)
                }
            })
        }, 200)
    })

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) createWindow()
    })
})

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit()
})

app.on('will-quit', () => {
    globalShortcut.unregisterAll()
})
