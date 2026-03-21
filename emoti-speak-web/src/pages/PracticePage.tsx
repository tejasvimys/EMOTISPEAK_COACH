import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { asrApi, childrenApi, sessionsApi, soundTargetsApi } from '../api/client'
import type { ChildSummaryResponse, SessionSummaryResponse, WordResponse } from '../api/client'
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

function getStarsForAccuracy(accuracyScore: number): number {
  if (accuracyScore >= 90) {
    return 2
  }

  if (accuracyScore >= 70) {
    return 1
  }

  return 0
}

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
  const [sessionStars, setSessionStars] = useState(0)
  const [childSummary, setChildSummary] = useState<ChildSummaryResponse | null>(null)
  const [isRecording, setIsRecording] = useState(false)
  const [recordingBase64, setRecordingBase64] = useState<string | null>(null)
  const [lastRecognizedText, setLastRecognizedText] = useState('')
  const [wordShownAt, setWordShownAt] = useState<number | null>(null)
  const [attemptCountForCurrentWord, setAttemptCountForCurrentWord] = useState(0)

  const [showAttemptEmoji, setShowAttemptEmoji] = useState(false)
  const [showFinaleBanner, setShowFinaleBanner] = useState(false)
  const celebrationCleanupRef = useRef<(() => void) | null>(null)
  const finaleBannerTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const hasTriggeredFinaleRef = useRef(false)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const recordingStartedAtRef = useRef<number | null>(null)
  const audioChunksRef = useRef<Blob[]>([])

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

      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop()
      }
    },
    [],
  )

  // Celebration behavior:
  // - For a correct attempt, briefly show a small floating emoji overlay near the word card.
  // - For session completion, trigger a one-time full-screen confetti burst and a "Great work!" banner.
  // - Avoid triggering multiple full-screen celebrations in a single session.
  // - Keep animation duration short (<= 1.5s) so kids stay focused on the next word.

  const currentWordItem = useMemo(() => {
    if (words.length === 0) {
      return null
    }

    return words[Math.min(currentWordIndex, words.length - 1)] ?? null
  }, [currentWordIndex, words])

  const currentWord = currentWordItem?.text ?? ''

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

        if (currentChild) {
          const summaryResult = await childrenApi.summary(currentChild.id)
          setChildSummary(summaryResult)
        }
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

  useEffect(() => {
    if (sessionId && currentWord) {
      setWordShownAt(Date.now())
      setAttemptCountForCurrentWord(0)
    }
  }, [currentWord, sessionId])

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
      setSessionStars(0)
      setLastRecognizedText('')
      setRecordingBase64(null)
      setWordShownAt(Date.now())
      setAttemptCountForCurrentWord(0)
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

  function blobToBase64(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()

      reader.onloadend = () => {
        if (typeof reader.result !== 'string') {
          reject(new Error('Failed to read recorded audio.'))
          return
        }

        resolve(reader.result)
      }

      reader.onerror = () => reject(new Error('Failed to process recorded audio.'))
      reader.readAsDataURL(blob)
    })
  }

  async function simulateSpeak() {
    if (!currentWordItem) {
      setError('No active word selected for recording.')
      return
    }

    if (typeof window.MediaRecorder === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setError('Audio recording is not supported in this browser.')
      return
    }

    setLoading(true)
    setError('')
    setFeedbackMessage('Listening...')

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const recorder = new MediaRecorder(stream)
      mediaRecorderRef.current = recorder
      recordingStartedAtRef.current = Date.now()
      audioChunksRef.current = []
      setIsRecording(true)

      const recordingResult = await new Promise<{ audioBase64: string }>((resolve, reject) => {
        recorder.ondataavailable = (event) => {
          if (event.data.size > 0) {
            audioChunksRef.current.push(event.data)
          }
        }

        recorder.onerror = () => {
          reject(new Error('Audio recording failed.'))
        }

        recorder.onstop = async () => {
          setIsRecording(false)
          mediaRecorderRef.current = null

          stream.getTracks().forEach((track) => track.stop())

          try {
            const audioBlob = new Blob(audioChunksRef.current, {
              type: recorder.mimeType || 'audio/webm',
            })
            const audioBase64 = await blobToBase64(audioBlob)
            resolve({ audioBase64 })
          } catch (blobError) {
            reject(blobError)
          }
        }

        recorder.start()

        window.setTimeout(() => {
          if (recorder.state !== 'inactive') {
            recorder.stop()
          }
        }, 2200)
      })

  setRecordingBase64(recordingResult.audioBase64)
      setFeedbackMessage('Nice speaking! Tap Submit to check your score.')
      setStep('recorded')
    } catch (recordError) {
      setError(recordError instanceof Error ? recordError.message : 'Failed to record audio')
      setFeedbackMessage('Tap Speak to try recording again.')
    } finally {
      setLoading(false)
    }
  }

  function moveNextWord() {
    setCurrentWordIndex((index) => index + 1)
    setRecordingBase64(null)
    setLastRecognizedText('')
    setFeedbackMessage('Great! Ready for the next word.')
    setStep('ready')
  }

  async function submitAttempt() {
    if (!sessionId || !currentWordItem) {
      return
    }

    if (!recordingBase64) {
      setError('Record audio first by tapping Speak.')
      return
    }

    setLoading(true)
    setError('')

    try {
      const now = Date.now()
      const latencyMs = wordShownAt ? Math.max(1, now - wordShownAt) : null
      const attemptIndexForWord = attemptCountForCurrentWord + 1
      setAttemptCountForCurrentWord(attemptIndexForWord)

      const asrResponse = await asrApi.createUtteranceFromAudio({
        sessionId,
        wordId: currentWordItem.id,
        targetWord: currentWord,
        audioBase64: recordingBase64,
        latencyMs,
        attemptIndexForWord,
      })

      const accuracyScore = asrResponse.accuracyScore
      setLastRecognizedText(asrResponse.recognizedText)
      const attemptStars = getStarsForAccuracy(accuracyScore)
      setSessionStars((currentValue) => currentValue + attemptStars)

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
        setRecordingBase64(null)
        setStep('next')
        return
      }

      const endedSession = await sessionsApi.end(sessionId)
      setSummary(endedSession)
      setSessionStars(endedSession.starsEarned)
      setSessionId(null)
      setStep('idle')
      setFeedbackMessage('Session complete! Awesome effort! 🎉')

      if (currentChild) {
        const updatedChildSummary = await childrenApi.summary(currentChild.id)
        setChildSummary(updatedChildSummary)
      }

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
      await simulateSpeak()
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
      return isRecording ? 'Listening...' : 'Speak'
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
          <div style={{ fontWeight: 700, color: theme.accentColor }}>⭐ x {sessionStars}</div>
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

          {lastRecognizedText && (
            <div
              style={{
                textAlign: 'center',
                fontSize: `${0.95 * theme.fontScale}rem`,
                color: '#475569',
                fontWeight: 600,
              }}
            >
              Heard: {lastRecognizedText}
            </div>
          )}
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
          disabled={loading || isRecording || !soundTargetId || words.length === 0}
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
            <div>
              You earned <strong>{summary.starsEarned}</strong> stars this session!
            </div>
            <div>
              Total stars so far: <strong>{childSummary?.totalStars ?? '...'}</strong>
            </div>
          </div>
        )}
      </div>
    </div>
    </>
  )
}
