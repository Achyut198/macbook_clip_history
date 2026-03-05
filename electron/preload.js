import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('electronAPI', {
    getClipboardHistory: () => ipcRenderer.invoke('get-clipboard-history'),
    onClipboardUpdate: (callback) => {
        const listener = (event, history) => callback(history)
        ipcRenderer.on('clipboard-update', listener)
        return () => {
            ipcRenderer.removeListener('clipboard-update', listener)
        }
    },
    pasteItem: (itemText) => ipcRenderer.send('paste-item', itemText)
})
