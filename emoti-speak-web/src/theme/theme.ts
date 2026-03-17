// Theme helpers for EmotiSpeak Coach.
//
// Goal:
// - Provide an age-aware UI theme so the app feels bright and playful for younger kids (4-6)
//   and slightly more muted and "coach-like" for older kids (7-10).
//
// Requirements:
// - Define an EmotiTheme type with properties for colors, border radius, and font scale.
// - Implement getThemeForAge(age?: number): EmotiTheme
//   - If age is undefined or <= 6, return a "little" kid theme:
//     - primaryColor: warm orange
//     - secondaryColor: bright blue
//     - backgroundColor: soft warm neutral
//     - accentColor: star yellow
//     - borderRadiusLg: 24px
//     - fontScale: 1.2
//     - usePlayfulMascot: true
//   - If age >= 7, return a "big" kid theme:
//     - Slightly less saturated colors
//     - borderRadiusLg: 16px
//     - fontScale: 1.0
//     - usePlayfulMascot: false
// - Export EmotiTheme and getThemeForAge.

export type EmotiTheme = {
  primaryColor: string
  secondaryColor: string
  backgroundColor: string
  accentColor: string
  borderRadiusLg: string
  fontScale: number
  usePlayfulMascot: boolean
}

const LITTLE_KID_THEME: EmotiTheme = {
  primaryColor: '#f97316',
  secondaryColor: '#2563eb',
  backgroundColor: '#fff7ed',
  accentColor: '#facc15',
  borderRadiusLg: '24px',
  fontScale: 1.2,
  usePlayfulMascot: true,
}

const BIG_KID_THEME: EmotiTheme = {
  primaryColor: '#ea580c',
  secondaryColor: '#1d4ed8',
  backgroundColor: '#f8fafc',
  accentColor: '#eab308',
  borderRadiusLg: '16px',
  fontScale: 1,
  usePlayfulMascot: false,
}

export function getThemeForAge(age?: number): EmotiTheme {
  if (age === undefined || age <= 6) {
    return LITTLE_KID_THEME
  }

  return BIG_KID_THEME
}
