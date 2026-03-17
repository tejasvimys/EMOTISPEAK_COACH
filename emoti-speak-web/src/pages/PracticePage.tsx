import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { sessionsApi, soundTargetsApi, utterancesApi } from '../api/client'
import type { SessionSummaryResponse } from '../api/client'
import { getCurrentChild } from '../state/currentChild'
import { useTheme } from '../theme/ThemeContext'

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

const PRACTICE_WORDS = ['rabbit', 'red', 'car']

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
  const [step, setStep] = useState<SessionStep>('idle')

  const navigate = useNavigate()
  const { theme } = useTheme()
  const currentChild = getCurrentChild()

  const currentWord = useMemo(
    () => PRACTICE_WORDS[Math.min(currentWordIndex, PRACTICE_WORDS.length - 1)],
    [currentWordIndex],
  )

  const successfulStars = attempts.filter((attempt) => attempt.accuracyScore >= 80).length
  const progressCount = sessionId ? currentWordIndex + 1 : 0
  const progressPercent = (progressCount / PRACTICE_WORDS.length) * 100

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

  async function startSession() {
    if (!currentChild) {
      navigate('/children')
      return
    }

    if (!soundTargetId) {
      setError('No active sound target found. Ensure backend has seeded sound targets.')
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
        setFeedbackMessage('Great job!')
      } else {
        setFeedbackMessage('Let\'s try again.')
      }

      const isLastWord = currentWordIndex >= PRACTICE_WORDS.length - 1
      if (!isLastWord) {
        setStep('next')
        return
      }

      const endedSession = await sessionsApi.end(sessionId)
      setSummary(endedSession)
      setSessionId(null)
      setStep('idle')
      setFeedbackMessage('Session complete! Awesome effort!')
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
          <div style={{ fontWeight: 700 }}>Word {progressCount} of {PRACTICE_WORDS.length}</div>
          <div style={{ fontWeight: 700, color: theme.accentColor }}>Stars: {successfulStars}</div>
        </div>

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
            borderRadius: theme.borderRadiusLg,
            backgroundColor: '#ffffff',
            border: '1px solid #e2e8f0',
            padding: '16px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}
        >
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
          disabled={loading || !soundTargetId}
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
  )
}
