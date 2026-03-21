import { useEffect, useMemo } from 'react'

const EMOJI_POOL = ['🎈', '🎊', '⭐', '🌟', '🎉', '🥳', '🎈', '🎊', '⭐', '🌟', '🎈', '🎉']

type FloatingItem = {
  id: number
  emoji: string
  left: number
  delay: number
  size: number
  duration: number
}

type Props = {
  active: boolean
  variant?: 'attempt' | 'finale'
  onDone?: () => void
}

/**
 * Renders floating emoji for quick attempt-level or finale feedback.
 * Auto-calls onDone after the generated animation window completes.
 */
export function FloatingEmoji({ active, variant = 'finale', onDone }: Readonly<Props>) {
  const items = useMemo<FloatingItem[]>(() => {
    if (!active) {
      return []
    }

    if (variant === 'attempt') {
      return Array.from({ length: 8 }, (_, i) => ({
        id: i,
        emoji: EMOJI_POOL[i % EMOJI_POOL.length],
        left: 14 + ((i * 11) % 72),
        delay: (i % 4) * 0.06,
        size: 1.1 + (i % 3) * 0.25,
        duration: 0.75 + (i % 3) * 0.12,
      }))
    }

    return Array.from({ length: 16 }, (_, i) => ({
      id: i,
      emoji: EMOJI_POOL[i % EMOJI_POOL.length],
      left: 4 + ((i * 7) % 92),
      delay: (i % 6) * 0.07,
      size: 1.4 + (i % 4) * 0.25,
      duration: 0.95 + (i % 4) * 0.1,
    }))
  }, [active, variant])

  const maxMs = useMemo(() => {
    if (items.length === 0) {
      return 0
    }

    return Math.max(...items.map((item) => item.delay + item.duration)) * 1000 + 100
  }, [items])

  useEffect(() => {
    if (!active || maxMs <= 0) {
      return
    }

    const timer = setTimeout(() => onDone?.(), maxMs)

    return () => clearTimeout(timer)
  }, [active, maxMs, onDone])

  if (!active || items.length === 0) return null

  const isAttempt = variant === 'attempt'

  return (
    <div
      style={{
        position: isAttempt ? 'absolute' : 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: isAttempt ? 2 : 9998,
        overflow: 'hidden',
      }}
    >
      {items.map((item) => (
        <span
          key={item.id}
          style={{
            position: 'absolute',
            bottom: '-8%',
            left: `${item.left}%`,
            fontSize: `${item.size}rem`,
            animation: `${isAttempt ? 'floatUpCard' : 'floatUp'} ${item.duration}s ${item.delay}s ease-out forwards`,
            opacity: 0,
            userSelect: 'none',
          }}
        >
          {item.emoji}
        </span>
      ))}
    </div>
  )
}
