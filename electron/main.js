import { app, BrowserWindow, ipcMain, clipboard, globalShortcut, screen, systemPreferences, Tray, Menu, nativeImage } from 'electron'
import path from 'path'
import { fileURLToPath } from 'url'
import { exec, execSync } from 'child_process'
import AutoLaunch from 'auto-launch'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const VITE_DEV_SERVER_URL = process.env.VITE_DEV_SERVER_URL
const IS_DEV = !!VITE_DEV_SERVER_URL

let mainWindow = null
let tray = null
let clipboardHistory = []
let previousClipboardText = ''
let isPasting = false
let lastNonElectronApp = ''
let navShortcutsRegistered = false
let windowReady = false

const autoLauncher = new AutoLaunch({
    name: 'ClipHistory',
    isHidden: true,
})

// --- Preload path resolution ---
function getPreloadPath() {
    if (IS_DEV) {
        // In dev, preload.cjs is in project root's electron/ folder
        return path.join(__dirname, '..', 'electron', 'preload.cjs')
    } else {
        // In production, it's bundled as an extraResource
        return path.join(process.resourcesPath, 'electron', 'preload.cjs')
    }
}

// --- Safe IPC send ---
function safeSend(channel, data) {
    if (!windowReady || !mainWindow || mainWindow.isDestroyed()) return
    const wc = mainWindow.webContents
    if (!wc || wc.isDestroyed()) return
    try { wc.send(channel, data) } catch (e) { /* ignore */ }
}

// --- Continuously track frontmost non-Electron app ---
function startAppTracking() {
    setInterval(() => {
        if (isPasting) return
        try {
            const raw = execSync('lsappinfo info -only name `lsappinfo front`', {
                timeout: 500, encoding: 'utf-8'
            }).trim()
            const match = raw.match(/"LSDisplayName"\s*=\s*"(.+)"/)
            if (match && match[1] &&
                match[1] !== 'Electron' &&
                match[1] !== 'CopyClip' &&
                match[1] !== 'ClipHistory') {
                lastNonElectronApp = match[1]
            }
        } catch (e) { /* ignore */ }
    }, 300)
}

// --- Navigation shortcuts ---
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

// --- Window management ---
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
            preload: getPreloadPath(),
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

    // Hide when clicking outside ONLY if we're not in the middle of pasting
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
        const point = screen.getCursorScreenPoint()
        const display = screen.getDisplayNearestPoint(point)
        const W = 400, H = 600
        let x = point.x + 10, y = point.y + 10
        if (x + W > display.bounds.x + display.bounds.width) x = point.x - W - 10
        if (y + H > display.bounds.y + display.bounds.height) y = point.y - H - 10

        mainWindow.setPosition(Math.round(x), Math.round(y))
        // Use show() so the window receives click events.
        // lastNonElectronApp is already up-to-date from startAppTracking.
        mainWindow.show()
        registerNavShortcuts()
        safeSend('clipboard-update', clipboardHistory)
    }
}

// --- Clipboard polling ---
let previousImageDataUrl = ''

function startClipboardPolling() {
    previousClipboardText = clipboard.readText() || ''
    const initImg = clipboard.readImage()
    if (initImg && !initImg.isEmpty()) previousImageDataUrl = initImg.toDataURL()

    setInterval(() => {
        const formats = clipboard.availableFormats()
        const hasImageFormat = formats.some(f => f.startsWith('image/'))

        // Always read text to keep previousClipboardText up to date
        const text = clipboard.readText() || ''
        const textChanged = text !== previousClipboardText
        if (textChanged) previousClipboardText = text

        let addedItem = false

        // Check image changes first
        if (hasImageFormat) {
            const img = clipboard.readImage()
            if (img && !img.isEmpty()) {
                const dataUrl = img.toDataURL()
                if (dataUrl !== previousImageDataUrl) {
                    previousImageDataUrl = dataUrl
                    clipboardHistory.unshift({
                        id: Date.now().toString(),
                        type: 'image',
                        dataUrl,
                        timestamp: Date.now(),
                    })
                    addedItem = true
                }
            }
        }

        // Add text only if we didn't just add an image (avoids splitting a single copy of image+text into two items)
        if (!addedItem && textChanged && text.trim() !== '') {
            const html = clipboard.readHTML() || ''
            clipboardHistory.unshift({
                id: Date.now().toString(),
                type: html && html.length > text.length ? 'richtext' : 'text',
                text,
                html: html || undefined,
                timestamp: Date.now(),
            })
            addedItem = true
        }

        if (addedItem) {
            if (clipboardHistory.length > 50) clipboardHistory.pop()
            safeSend('clipboard-update', clipboardHistory)
        }
    }, 500)
}

// --- App lifecycle ---
app.whenReady().then(async () => {
    if (app.dock) app.dock.hide()

    // Check accessibility
    systemPreferences.isTrustedAccessibilityClient(true)

    // Enable auto-launch
    try {
        const isEnabled = await autoLauncher.isEnabled()
        if (!isEnabled) await autoLauncher.enable()
    } catch (e) { /* ignore in dev */ }

    createWindow()
    startClipboardPolling()
    startAppTracking()

    // --- System tray ---
    const trayIconPath = IS_DEV
        ? path.join(__dirname, '..', 'build', 'tray-icon.png')
        : path.join(process.resourcesPath, 'tray-icon.png')

    const trayIcon = nativeImage.createFromPath(trayIconPath).resize({ width: 18, height: 18 })
    tray = new Tray(trayIcon)
    tray.setToolTip('ClipHistory - ⌘⇧V')

    const buildTrayMenu = async () => {
        const autoLaunchEnabled = await autoLauncher.isEnabled().catch(() => false)
        const contextMenu = Menu.buildFromTemplate([
            { label: 'Show History (⌘⇧V)', click: () => toggleWindow() },
            { type: 'separator' },
            {
                label: 'Start at Login',
                type: 'checkbox',
                checked: autoLaunchEnabled,
                click: async (menuItem) => {
                    if (menuItem.checked) {
                        await autoLauncher.enable()
                    } else {
                        await autoLauncher.disable()
                    }
                },
            },
            { type: 'separator' },
            { label: 'Quit ClipHistory', click: () => app.quit() },
        ])
        tray.setContextMenu(contextMenu)
    }
    buildTrayMenu()

    globalShortcut.register('CommandOrControl+Shift+V', () => toggleWindow())

    ipcMain.handle('get-clipboard-history', () => clipboardHistory)

    ipcMain.on('paste-item', (event, item) => {
        const targetApp = lastNonElectronApp
        isPasting = true
        unregisterNavShortcuts()

        if (item.type === 'image') {
            // Write image back to clipboard
            const img = nativeImage.createFromDataURL(item.dataUrl)
            clipboard.writeImage(img)
        } else {
            clipboard.writeText(item.text)
            previousClipboardText = item.text
        }

        mainWindow.hide()

        setTimeout(() => {
            let cmd
            if (targetApp) {
                cmd = `osascript -e 'tell application "${targetApp}" to activate' -e 'delay 0.2' -e 'tell application "System Events" to keystroke "v" using command down'`
            } else {
                cmd = `osascript -e 'tell application "System Events" to keystroke "v" using command down'`
            }
            exec(cmd, (error) => {
                isPasting = false
                if (error && IS_DEV) console.error("Paste failed:", error.message)
            })
        }, 200)
    })

    ipcMain.on('close-window', () => {
        hideWindow()
    })

    ipcMain.on('quit-app', () => {
        app.quit()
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
