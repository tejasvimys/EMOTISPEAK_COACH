import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  sessionsApi,
  soundTargetsApi,
  storageKeys,
  utterancesApi,
} from '../api/client'
import type { SessionSummaryResponse } from '../api/client'

const PRACTICE_WORDS = ['rabbit', 'red', 'car']

type Attempt = {
  targetWord: string
  accuracyScore: number
}

export function PracticePage() {
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [currentWordIndex, setCurrentWordIndex] = useState(0)
  const [recognizedText, setRecognizedText] = useState('')
  const [attempts, setAttempts] = useState<Attempt[]>([])
  const [feedback, setFeedback] = useState('')
  const [summary, setSummary] = useState<SessionSummaryResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [soundTargetId, setSoundTargetId] = useState<string | null>(null)

  const navigate = useNavigate()

  const selectedChildId = localStorage.getItem(storageKeys.selectedChildId)

  const currentWord = useMemo(
    () => PRACTICE_WORDS[Math.min(currentWordIndex, PRACTICE_WORDS.length - 1)],
    [currentWordIndex],
  )

  useEffect(() => {
    if (!selectedChildId) {
      navigate('/children', { replace: true })
      return
    }

    async function loadSoundTargets() {
      try {
        const targets = await soundTargetsApi.list()
        setSoundTargetId(targets[0]?.id ?? null)
      } catch (loadError) {
        setError(
          loadError instanceof Error
            ? loadError.message
            : 'Failed to load sound targets',
        )
      }
    }

    void loadSoundTargets()
  }, [navigate, selectedChildId])

  async function startSession() {
    if (!selectedChildId) {
      navigate('/children')
      return
    }

    if (!soundTargetId) {
      setError('No active sound target found. Ensure backend has seeded sound targets.')
      return
    }

    setError('')
    setLoading(true)

    try {
      const started = await sessionsApi.start(selectedChildId, soundTargetId, 'web')
      setSessionId(started.id)
      setCurrentWordIndex(0)
      setAttempts([])
      setRecognizedText('')
      setFeedback('Session started. Tap Record, then Submit attempt.')
      setSummary(null)
    } catch (startError) {
      setError(startError instanceof Error ? startError.message : 'Failed to start session')
    } finally {
      setLoading(false)
    }
  }

  function simulateRecord() {
    setRecognizedText(currentWord)
    setFeedback('Recording simulated. Ready to submit.')
  }

  async function submitAttempt() {
    if (!sessionId) {
      setError('Start a session first.')
      return
    }

    const accuracyScore = recognizedText.trim().toLowerCase() === currentWord ? 100 : 0

    setLoading(true)
    setError('')

    try {
      await utterancesApi.create({
        sessionId,
        targetWord: currentWord,
        recognizedText: recognizedText || currentWord,
        accuracyScore,
      })

      const updatedAttempts = [...attempts, { targetWord: currentWord, accuracyScore }]
      setAttempts(updatedAttempts)

      if (accuracyScore >= 80) {
        setFeedback('Great job!')
      } else {
        setFeedback('Let\'s try again.')
      }

      const isLastWord = currentWordIndex >= PRACTICE_WORDS.length - 1
      if (!isLastWord) {
        setCurrentWordIndex((index) => index + 1)
        setRecognizedText('')
        return
      }

      const endedSession = await sessionsApi.end(sessionId)
      setSummary(endedSession)
      setSessionId(null)
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Failed to submit attempt')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="stack">
      <div className="page-card stack">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <h1 className="page-title">Practice</h1>
          <button onClick={() => navigate('/children')}>Back to Children</button>
        </div>
        <p className="page-subtitle">Sound target: /r/</p>

        {error && <p className="error-box">{error}</p>}
        {feedback && !error && <p className="success-box">{feedback}</p>}

        {!sessionId && (
          <button className="primary" onClick={startSession} disabled={loading || !soundTargetId}>
            {loading ? 'Starting...' : 'Start Session'}
          </button>
        )}

        {sessionId && (
          <div className="stack spacer-top">
            <div>Word {currentWordIndex + 1} / {PRACTICE_WORDS.length}</div>
            <p className="practice-word">{currentWord}</p>

            <div className="row-wrap">
              <button className="primary" onClick={simulateRecord} disabled={loading}>
                Record
              </button>
              <button onClick={submitAttempt} disabled={loading}>
                {loading ? 'Submitting...' : 'Submit attempt'}
              </button>
            </div>

            <label className="stack">
              <span>Recognized text (editable for testing)</span>
              <input
                type="text"
                value={recognizedText}
                onChange={(event) => setRecognizedText(event.target.value)}
              />
            </label>
          </div>
        )}
      </div>

      <div className="page-card stack">
        <h2>Attempt Summary</h2>
        {attempts.length === 0 ? (
          <p>No attempts yet.</p>
        ) : (
          <ul className="children-list">
            {attempts.map((attempt, index) => (
              <li key={`${attempt.targetWord}-${index}`} className="children-item">
                <span>{attempt.targetWord}</span>
                <strong>{attempt.accuracyScore}%</strong>
              </li>
            ))}
          </ul>
        )}

        {summary && (
          <div className="summary-grid">
            <div className="children-item">
              <span>Total Attempts</span>
              <strong>{summary.totalAttempts}</strong>
            </div>
            <div className="children-item">
              <span>Average Accuracy</span>
              <strong>{summary.avgAccuracy?.toFixed(1) ?? 0}%</strong>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
