// Simple state helper for the currently selected child.
//
// Requirements:
// - Store selected child id and age in localStorage so it persists across reloads.
// - Export functions:
//   - setCurrentChild(child: { id: string; nickname: string; ageYears?: number })
//   - getCurrentChild(): { id: string; nickname: string; ageYears?: number } | null

type CurrentChild = {
  id: string
  nickname: string
  ageYears?: number
}

const CURRENT_CHILD_KEY = 'currentChild'

export function setCurrentChild(child: CurrentChild): void {
  localStorage.setItem(CURRENT_CHILD_KEY, JSON.stringify(child))
}

export function getCurrentChild(): CurrentChild | null {
  const rawValue = localStorage.getItem(CURRENT_CHILD_KEY)

  if (!rawValue) {
    return null
  }

  try {
    const parsed = JSON.parse(rawValue) as Partial<CurrentChild>
    if (!parsed.id || !parsed.nickname) {
      return null
    }

    return {
      id: parsed.id,
      nickname: parsed.nickname,
      ageYears: parsed.ageYears,
    }
  } catch {
    return null
  }
}

export function clearCurrentChild(): void {
  localStorage.removeItem(CURRENT_CHILD_KEY)
}
