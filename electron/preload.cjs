const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
    getClipboardHistory: () => ipcRenderer.invoke('get-clipboard-history'),
    onClipboardUpdate: (callback) => {
        const listener = (event, history) => callback(history)
        ipcRenderer.on('clipboard-update', listener)
        return () => ipcRenderer.removeListener('clipboard-update', listener)
    },
    pasteItem: (item) => ipcRenderer.send('paste-item', item),
    closeWindow: () => ipcRenderer.send('close-window'),
    quitApp: () => ipcRenderer.send('quit-app'),
    onNavKey: (callback) => {
        const listener = (event, key) => callback(key)
        ipcRenderer.on('nav-key', listener)
        return () => ipcRenderer.removeListener('nav-key', listener)
    }
})
