import confetti from 'canvas-confetti'

const BURST_COLORS = ['#ff6b6b', '#ffd93d', '#6bcb77', '#4d96ff', '#ff922b', '#c77dff']

/** Small confetti burst after each successful word attempt. */
export function fireAttemptSuccess() {
  void confetti({
    particleCount: 45,
    spread: 55,
    origin: { x: 0.5, y: 0.58 },
    colors: BURST_COLORS,
    ticks: 60,
    gravity: 1,
    startVelocity: 28,
  })
}

/**
 * One-time full-screen burst after completing a session.
 * Returns a cleanup function for API consistency.
 */
export function fireGrandFinale(): () => void {
  void confetti({
    particleCount: 140,
    spread: 75,
    startVelocity: 34,
    ticks: 90,
    gravity: 0.95,
    zIndex: 9999,
    origin: { x: 0.5, y: 0.58 },
    colors: BURST_COLORS,
  })

  return () => undefined
}
