export interface AuthResponse {
  userId: string
  email: string
  accessToken: string
}

export interface ChildResponse {
  id: string
  nickname: string
  ageYears: number | null
  totalStars: number
}

export interface ChildSummaryResponse {
  childId: string
  nickname: string
  ageYears: number | null
  totalStars: number
  sessionsPerWeek: Array<{
    weekStartUtc: string
    sessionCount: number
  }>
  accuracyOverTime: Array<{
    startedAtUtc: string
    avgAccuracy: number | null
  }>
}

export interface SoundTargetResponse {
  id: string
  code: string
  displayName: string
  description: string | null
}

export interface WordResponse {
  id: string
  text: string
  imageUrl: string | null
  sortOrder: number
}

export interface SessionSummaryResponse {
  id: string
  childId: string
  soundTargetId: string
  startedAtUtc: string
  endedAtUtc: string | null
  avgAccuracy: number | null
  totalAttempts: number
  starsEarned: number
}

export interface UtteranceResponse {
  id: string
  sessionId: string
  targetWord: string
  recognizedText: string
  accuracyScore: number
  confidence: number | null
  createdAtUtc: string
}

export interface AsrUtteranceRequest {
  sessionId: string
  wordId: string
  targetWord: string
  audioBase64: string
  latencyMs?: number | null
  attemptIndexForWord?: number | null
}

export interface AsrUtteranceResponse {
  utteranceId: string
  targetWord: string
  recognizedText: string
  accuracyScore: number
  confidence: number | null
  createdAtUtc: string
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5147'

const ACCESS_TOKEN_KEY = 'accessToken'

function buildHeaders(extraHeaders?: HeadersInit): Headers {
  const headers = new Headers(extraHeaders)
  const token = localStorage.getItem(ACCESS_TOKEN_KEY)

  if (!headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  return headers
}

async function parseError(response: Response): Promise<string> {
  try {
    const payload = (await response.json()) as { error?: string; title?: string }
    return payload.error ?? payload.title ?? `Request failed with ${response.status}`
  } catch {
    return `Request failed with ${response.status}`
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: buildHeaders(init?.headers),
  })

  if (!response.ok) {
    throw new Error(await parseError(response))
  }

  return (await response.json()) as T
}

export const authApi = {
  login: (email: string, password: string) =>
    request<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  register: (email: string, password: string) =>
    request<AuthResponse>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
}

export const childrenApi = {
  list: () => request<ChildResponse[]>('/api/children'),

  summary: (childId: string) => request<ChildSummaryResponse>(`/api/children/${childId}/summary`),

  create: (nickname: string, ageYears: number | null) =>
    request<ChildResponse>('/api/children', {
      method: 'POST',
      body: JSON.stringify({ nickname, ageYears }),
    }),
}

export const soundTargetsApi = {
  list: () => request<SoundTargetResponse[]>('/api/soundtargets'),

  listWords: (soundTargetId: string) =>
    request<WordResponse[]>(`/api/soundtargets/${soundTargetId}/words`),
}

export const sessionsApi = {
  start: (childId: string, soundTargetId: string, deviceType = 'web') =>
    request<SessionSummaryResponse>('/api/sessions/start', {
      method: 'POST',
      body: JSON.stringify({ childId, soundTargetId, deviceType }),
    }),

  end: (sessionId: string) =>
    request<SessionSummaryResponse>(`/api/sessions/${sessionId}/end`, {
      method: 'POST',
    }),
}

export const utterancesApi = {
  create: (payload: {
    sessionId: string
    targetWord: string
    recognizedText: string
    accuracyScore: number
    confidence?: number | null
    audioUrl?: string | null
  }) =>
    request<UtteranceResponse>('/api/utterances', {
      method: 'POST',
      body: JSON.stringify({
        ...payload,
        confidence: payload.confidence ?? null,
        audioUrl: payload.audioUrl ?? null,
      }),
    }),
}

export const asrApi = {
  createUtteranceFromAudio: (payload: AsrUtteranceRequest) =>
    request<AsrUtteranceResponse>('/api/asr/utterances', {
      method: 'POST',
      body: JSON.stringify({
        ...payload,
        latencyMs: payload.latencyMs ?? null,
        attemptIndexForWord: payload.attemptIndexForWord ?? null,
      }),
    }),
}

export const storageKeys = {
  accessToken: ACCESS_TOKEN_KEY,
  selectedChildId: 'selectedChildId',
}
