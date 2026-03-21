import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { sessionsApi, soundTargetsApi, utterancesApi } from '../api/client'
import type { SessionSummaryResponse, WordResponse } from '../api/client'
import { FloatingEmoji } from '../components/FloatingEmoji'
import { getCurrentChild } from '../state/currentChild'
import { useTheme } from '../theme/ThemeContext'
import { fireAttemptSuccess, fireGrandFinale } from '../utils/celebration'

// PracticePage visual and interaction design:
//
// Layout:
// - Background: use theme.backgroundColor.
// - Centered column layout with max width for content.
// - Top: progress bar ("Word X of Y") using theme.secondaryColor.
// - Middle: large card with rounded corners (theme.borderRadiusLg) showing:
//   - Big picture area (placeholder colored box for now).
//   - Large word text, scaled by theme.fontScale.
// - Bottom: single large primary button ("Speak", "Submit", or "Next") using theme.primaryColor.
// - Small elements only: star counter and optional mascot bubble using theme.accentColor.
//
// Behavior:
// - Keep the number of on-screen elements minimal to avoid distraction.
// - Use more playful visuals when theme.usePlayfulMascot is true, and simpler visuals when false.
// TODO: Load practice words from backend for the selected sound.
// - When the screen mounts and we have a selected soundTargetId:
//   - Call GET /api/soundtargets/{id}/words.
//   - Store the resulting WordResponse[] in state.
// - Use that list to drive the practice loop instead of a hard-coded array.

type Attempt = {
  targetWord: string
  accuracyScore: number
}

type SessionStep = 'idle' | 'ready' | 'recorded' | 'next'

export function PracticePage() {
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [currentWordIndex, setCurrentWordIndex] = useState(0)
  const [attempts, setAttempts] = useState<Attempt[]>([])
  const [summary, setSummary] = useState<SessionSummaryResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [feedbackMessage, setFeedbackMessage] = useState('Tap Start Session to begin!')
  const [soundTargetId, setSoundTargetId] = useState<string | null>(null)
  const [words, setWords] = useState<WordResponse[]>([])
  const [step, setStep] = useState<SessionStep>('idle')

  const [showAttemptEmoji, setShowAttemptEmoji] = useState(false)
  const [showFinaleBanner, setShowFinaleBanner] = useState(false)
  const celebrationCleanupRef = useRef<(() => void) | null>(null)
  const finaleBannerTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const hasTriggeredFinaleRef = useRef(false)

  const navigate = useNavigate()
  const { theme } = useTheme()
  const currentChild = getCurrentChild()

  // Cancel any running celebration timers when the component unmounts.
  useEffect(
    () => () => {
      celebrationCleanupRef.current?.()
      if (finaleBannerTimerRef.current) {
        clearTimeout(finaleBannerTimerRef.current)
      }
    },
    [],
  )

  // Celebration behavior:
  // - For a correct attempt, briefly show a small floating emoji overlay near the word card.
  // - For session completion, trigger a one-time full-screen confetti burst and a "Great work!" banner.
  // - Avoid triggering multiple full-screen celebrations in a single session.
  // - Keep animation duration short (<= 1.5s) so kids stay focused on the next word.

  const currentWord = useMemo(() => {
    if (words.length === 0) {
      return ''
    }

    return words[Math.min(currentWordIndex, words.length - 1)]?.text ?? ''
  }, [currentWordIndex, words])

  const successfulStars = attempts.filter((attempt) => attempt.accuracyScore >= 80).length
  const progressCount = sessionId && words.length > 0 ? Math.min(currentWordIndex + 1, words.length) : 0
  const progressPercent = words.length > 0 ? (progressCount / words.length) * 100 : 0

  useEffect(() => {
    if (!currentChild) {
      navigate('/children', { replace: true })
      return
    }

    async function loadSoundTargets() {
      try {
        const targets = await soundTargetsApi.list()
        setSoundTargetId(targets[0]?.id ?? null)
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : 'Failed to load sound targets')
      }
    }

    void loadSoundTargets()
  }, [currentChild, navigate])

  useEffect(() => {
    if (!soundTargetId) {
      setWords([])
      return
    }

    const selectedSoundTargetId = soundTargetId

    async function loadWords() {
      try {
        const soundWords = await soundTargetsApi.listWords(selectedSoundTargetId)
        setWords(soundWords)
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : 'Failed to load practice words')
      }
    }

    void loadWords()
  }, [soundTargetId])

  async function startSession() {
    if (!currentChild) {
      navigate('/children')
      return
    }

    if (!soundTargetId) {
      setError('No active sound target found. Ensure backend has seeded sound targets.')
      return
    }

    if (words.length === 0) {
      setError('No active words found for the selected sound target.')
      return
    }

    setLoading(true)
    setError('')

    try {
      const started = await sessionsApi.start(currentChild.id, soundTargetId, 'web')
      setSessionId(started.id)
      setCurrentWordIndex(0)
      setAttempts([])
      setSummary(null)
      setShowAttemptEmoji(false)
      setShowFinaleBanner(false)
      hasTriggeredFinaleRef.current = false
      celebrationCleanupRef.current?.()
      setFeedbackMessage('Say the word clearly. You can do it!')
      setStep('ready')
    } catch (startError) {
      setError(startError instanceof Error ? startError.message : 'Failed to start session')
    } finally {
      setLoading(false)
    }
  }

  function simulateSpeak() {
    setFeedbackMessage('Nice speaking! Tap Submit to check your score.')
    setStep('recorded')
  }

  function moveNextWord() {
    setCurrentWordIndex((index) => index + 1)
    setFeedbackMessage('Great! Ready for the next word.')
    setStep('ready')
  }

  async function submitAttempt() {
    if (!sessionId) {
      return
    }

    const accuracyScore = 100

    setLoading(true)
    setError('')

    try {
      await utterancesApi.create({
        sessionId,
        targetWord: currentWord,
        recognizedText: currentWord,
        accuracyScore,
      })

      const updatedAttempts = [...attempts, { targetWord: currentWord, accuracyScore }]
      setAttempts(updatedAttempts)

      if (accuracyScore >= 80) {
        setFeedbackMessage('Great job! ⭐')
        setShowAttemptEmoji(true)
        fireAttemptSuccess()
      } else {
        setFeedbackMessage("Let's try again.")
      }

      const isLastWord = currentWordIndex >= words.length - 1
      if (!isLastWord) {
        setStep('next')
        return
      }

      const endedSession = await sessionsApi.end(sessionId)
      setSummary(endedSession)
      setSessionId(null)
      setStep('idle')
      setFeedbackMessage('Session complete! Awesome effort! 🎉')

      if (!hasTriggeredFinaleRef.current) {
        hasTriggeredFinaleRef.current = true
        celebrationCleanupRef.current?.()
        celebrationCleanupRef.current = fireGrandFinale()
        setShowFinaleBanner(true)

        if (finaleBannerTimerRef.current) {
          clearTimeout(finaleBannerTimerRef.current)
        }

        finaleBannerTimerRef.current = setTimeout(() => {
          setShowFinaleBanner(false)
        }, 1500)
      }
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Failed to submit attempt')
    } finally {
      setLoading(false)
    }
  }

  async function handlePrimaryAction() {
    if (!sessionId) {
      await startSession()
      return
    }

    if (step === 'ready') {
      simulateSpeak()
      return
    }

    if (step === 'recorded') {
      await submitAttempt()
      return
    }

    if (step === 'next') {
      moveNextWord()
    }
  }

  function getButtonLabel(): string {
    if (!sessionId) {
      return loading ? 'Starting...' : 'Start Session'
    }

    if (step === 'ready') {
      return 'Speak'
    }

    if (step === 'recorded') {
      return loading ? 'Submitting...' : 'Submit'
    }

    return 'Next'
  }

  return (
    <>
    <FloatingEmoji active={showFinaleBanner} variant="finale" />
    <div
      style={{
        minHeight: 'calc(100vh - 56px)',
        backgroundColor: theme.backgroundColor,
        display: 'flex',
        justifyContent: 'center',
        padding: '16px',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 600,
          borderRadius: theme.borderRadiusLg,
          backgroundColor: '#ffffff',
          boxShadow: '0 8px 20px rgba(0,0,0,0.08)',
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontWeight: 700 }}>Word {progressCount} of {words.length}</div>
          <div style={{ fontWeight: 700, color: theme.accentColor }}>Stars: {successfulStars}</div>
        </div>

        {showFinaleBanner && (
          <div
            style={{
              borderRadius: 12,
              backgroundColor: '#fef3c7',
              border: '1px solid #f59e0b',
              color: '#78350f',
              padding: '10px 12px',
              fontWeight: 800,
              textAlign: 'center',
            }}
          >
            Great work! You finished the session!
          </div>
        )}

        <div
          style={{
            height: 10,
            borderRadius: 999,
            backgroundColor: '#e5e7eb',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${progressPercent}%`,
              height: '100%',
              backgroundColor: theme.secondaryColor,
              transition: 'width 200ms ease',
            }}
          />
        </div>

        <div
          style={{
            position: 'relative',
            borderRadius: theme.borderRadiusLg,
            backgroundColor: '#ffffff',
            border: '1px solid #e2e8f0',
            padding: '16px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}
        >
          <FloatingEmoji
            active={showAttemptEmoji}
            variant="attempt"
            onDone={() => setShowAttemptEmoji(false)}
          />
          <div
            style={{
              height: 180,
              borderRadius: theme.borderRadiusLg,
              backgroundColor: '#fde68a',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              color: '#7c2d12',
            }}
          >
            Picture Placeholder
          </div>

          <div
            style={{
              textAlign: 'center',
              fontSize: `${2.2 * theme.fontScale}rem`,
              fontWeight: 800,
              color: '#0f172a',
              textTransform: 'capitalize',
            }}
          >
            {currentWord}
          </div>
        </div>

        {theme.usePlayfulMascot && (
          <div
            style={{
              alignSelf: 'flex-end',
              backgroundColor: theme.accentColor,
              borderRadius: '999px',
              padding: '8px 12px',
              fontSize: `${0.85 * theme.fontScale}rem`,
              fontWeight: 600,
              color: '#1f2937',
            }}
          >
            {feedbackMessage}
          </div>
        )}

        {!theme.usePlayfulMascot && (
          <div style={{ color: '#334155', fontWeight: 600 }}>{feedbackMessage}</div>
        )}

        {error && (
          <div
            style={{
              border: '1px solid #dc2626',
              backgroundColor: 'rgba(220,38,38,0.1)',
              color: '#b91c1c',
              borderRadius: 10,
              padding: 10,
            }}
          >
            {error}
          </div>
        )}

        <button
          onClick={() => {
            void handlePrimaryAction()
          }}
          disabled={loading || !soundTargetId || words.length === 0}
          style={{
            backgroundColor: theme.primaryColor,
            color: '#ffffff',
            border: 'none',
            borderRadius: theme.borderRadiusLg,
            padding: '16px',
            fontSize: `${1.1 * theme.fontScale}rem`,
            fontWeight: 700,
            width: '100%',
            cursor: 'pointer',
          }}
        >
          {getButtonLabel()}
        </button>

        <button
          onClick={() => navigate('/children')}
          style={{
            borderRadius: 12,
            border: '1px solid #cbd5e1',
            backgroundColor: '#ffffff',
            padding: '10px',
            cursor: 'pointer',
          }}
        >
          Back to Children
        </button>

        {summary && (
          <div
            style={{
              border: '1px solid #d1d5db',
              borderRadius: theme.borderRadiusLg,
              backgroundColor: '#f8fafc',
              padding: 14,
              display: 'grid',
              gap: 10,
            }}
          >
            <div style={{ fontWeight: 700 }}>Session Summary</div>
            <div>Total Attempts: {summary.totalAttempts}</div>
            <div>Avg Accuracy: {summary.avgAccuracy?.toFixed(1) ?? 0}%</div>
          </div>
        )}
      </div>
    </div>
    </>
  )
}
