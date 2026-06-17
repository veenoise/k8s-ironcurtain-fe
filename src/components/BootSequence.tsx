import { useState, useEffect, useRef } from 'react'

const bootLines = [
  "INITIALIZING MEMORY...",
  "CHECKING FILE SYSTEM INTEGRITY...",
  "ALLOCATING KG-BUFFER [640KB]...",
  "LOADING ENCRYPTION MODULES...",
  "ESTABLISHING SECURE TUNNEL...",
  "NODE 04 STATUS: ONLINE",
  "----------------------------------",
  "WELCOME TO IRON_CURTAIN_OS v2.4",
  "AWAITING INPUT...",
]

export default function BootSequence() {
  const [visibleLines, setVisibleLines] = useState<string[]>([])
  const indexRef = useRef(0)
  const mountedRef = useRef(true)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    mountedRef.current = true
    indexRef.current = 0
    let timeoutId: ReturnType<typeof setTimeout>

    function addLine() {
      if (!mountedRef.current) return
      const idx = indexRef.current
      if (idx < bootLines.length) {
        setVisibleLines((prev) => [...prev, bootLines[idx]])
        indexRef.current = idx + 1
        timeoutId = setTimeout(addLine, Math.random() * 400 + 100)
      }
    }

    const startId = setTimeout(addLine, 500)
    return () => {
      mountedRef.current = false
      clearTimeout(startId)
      clearTimeout(timeoutId)
    }
  }, [])

  useEffect(() => {
    if (scrollRef.current) {
      const el = scrollRef.current
      const isAtBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 32
      if (isAtBottom) {
        el.scrollTop = el.scrollHeight
      }
    }
  }, [visibleLines])

  return (
    <div ref={scrollRef} className="w-full max-w-2xl mb-8 font-body-md text-primary-fixed-dim h-48 overflow-y-auto">
      {visibleLines.map((line, i) => {
        const isOnline = typeof line === 'string' && line.includes("ONLINE")
        return (
          <p
            key={i}
            className={`mb-1 font-body-md ${isOnline ? 'text-primary-fixed font-bold' : ''}`}
            style={isOnline ? { textShadow: '0 0 8px rgba(118,255,101,0.8), 0 0 12px rgba(118,255,101,0.4)' } : undefined}
          >
            [{new Date().toLocaleTimeString('en-GB')}] {line}
          </p>
        )
      })}
    </div>
  )
}
