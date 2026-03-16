import { useEffect, useState, useRef, useCallback } from 'react'

function App() {
  const [history, setHistory] = useState([])
  const [selectedIndex, setSelectedIndex] = useState(0)
  const listRef = useRef(null)
  const historyRef = useRef([])
  const selectedIndexRef = useRef(0)

  useEffect(() => { historyRef.current = history }, [history])
  useEffect(() => { selectedIndexRef.current = selectedIndex }, [selectedIndex])

  const handlePaste = useCallback((item) => {
    if (window.electronAPI) {
      window.electronAPI.pasteItem(item)
    }
  }, [])

  useEffect(() => {
    if (window.electronAPI) {
      window.electronAPI.getClipboardHistory().then((h) => setHistory([...h]))
      const unsubClipboard = window.electronAPI.onClipboardUpdate((newHistory) => {
        setHistory([...newHistory])
      })
      const unsubNav = window.electronAPI.onNavKey((key) => {
        const h = historyRef.current
        const idx = selectedIndexRef.current
        if (key === 'down') {
          setSelectedIndex(prev => Math.min(prev + 1, h.length - 1))
        } else if (key === 'up') {
          setSelectedIndex(prev => Math.max(prev - 1, 0))
        } else if (key === 'enter') {
          if (h.length > 0 && idx >= 0 && idx < h.length) {
            handlePaste(h[idx])
          }
        }
      })
      return () => {
        if (unsubClipboard) unsubClipboard()
        if (unsubNav) unsubNav()
      }
    }
  }, [handlePaste])

  useEffect(() => {
    if (listRef.current) {
      const activeElement = listRef.current.children[selectedIndex]
      if (activeElement) {
        activeElement.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
      }
    }
  }, [selectedIndex])

  return (
    <div className="flex flex-col h-screen w-full bg-[var(--color-glass-bg)] backdrop-blur-xl border border-[var(--color-glass-border)] rounded-xl shadow-2xl overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--color-glass-border)] bg-black/20">
        <h1 className="text-sm font-semibold text-white tracking-wide">📋 ClipHistory</h1>
        <div className="flex items-center gap-3">
          <div className="text-xs text-[var(--color-text-secondary)] mr-2">⌘⇧V</div>
          
          {/* Close Window Button */}
          <button 
            onClick={() => window.electronAPI && window.electronAPI.closeWindow()}
            className="text-[var(--color-text-secondary)] hover:text-white transition-colors"
            title="Hide Window (Esc)"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          {/* Quit App Button */}
          <button 
            onClick={() => window.electronAPI && window.electronAPI.quitApp()}
            className="text-[var(--color-text-secondary)] hover:text-red-400 transition-colors ml-1"
            title="Quit ClipHistory"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </button>
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-2" ref={listRef}>
        {history.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-[var(--color-text-secondary)] opacity-70">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-10 h-10 mb-2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 01-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 011.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 00-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 01-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 00-3.375-3.375h-1.5a1.125 1.125 0 01-1.125-1.125v-1.5a3.375 3.375 0 00-3.375-3.375H9.75" />
            </svg>
            <p className="text-sm">Your clipboard is empty</p>
            <p className="text-xs mt-1 opacity-50">Copy something to get started</p>
          </div>
        ) : (
          history.map((item, index) => (
            <div
              key={item.id}
              onClick={() => {
                setSelectedIndex(index)
                handlePaste(item)
              }}
              onMouseEnter={() => setSelectedIndex(index)}
              className={`p-3 rounded-lg cursor-pointer transition-all duration-200 ease-in-out border group animate-[fadeIn_0.2s_ease-out] ${index === selectedIndex
                ? 'bg-blue-500/20 border-blue-500/50 shadow-[0_0_15px_rgba(59,130,246,0.15)]'
                : 'bg-white/5 border-transparent hover:bg-[var(--color-glass-hover)] hover:border-[var(--color-glass-border)]'
                }`}
            >
              <div className="flex justify-between items-start mb-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-[var(--color-text-secondary)]">
                    {item.type === 'image' ? '🖼️ Image' : item.type === 'richtext' ? '📄 Rich' : '📝 Text'}
                  </span>
                  <p className="text-xs text-[var(--color-text-secondary)]">
                    {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
                {index === selectedIndex && (
                  <span className="text-[10px] text-blue-400 font-medium px-2 py-0.5 bg-blue-500/10 rounded-full">Enter ↵</span>
                )}
              </div>

              {item.type === 'image' ? (
                <div className="mt-1 rounded-md overflow-hidden bg-black/20 flex items-center justify-center max-h-32">
                  <img src={item.dataUrl} alt="Clipboard image" className="max-h-32 object-contain" />
                </div>
              ) : (
                <p className={`text-sm truncate-2-lines leading-relaxed ${index === selectedIndex ? 'text-white' : 'text-[var(--color-text-primary)]'}`}>
                  {item.text}
                </p>
              )}
            </div>
          ))
        )}
      </div>

      <style>{`
        .truncate-2-lines {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>
    </div>
  )
}

export default App
