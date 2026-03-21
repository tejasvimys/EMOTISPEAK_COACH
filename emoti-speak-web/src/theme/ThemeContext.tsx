// React context for the current EmotiSpeak theme.
//
// Requirements:
// - Use EmotiTheme type from theme.ts.
// - Provide ThemeContext with a value { theme, setTheme }.
// - Implement ThemeProvider component that accepts children and an initialTheme.
// - If no initialTheme is provided, default to getThemeForAge(undefined).
// - Export a useTheme() hook that returns the current theme.

/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useMemo, useState } from 'react'
import type { Dispatch, ReactNode, SetStateAction } from 'react'
import { getThemeForAge } from './theme'
import type { EmotiTheme } from './theme'

type ThemeContextValue = {
  theme: EmotiTheme
  setTheme: Dispatch<SetStateAction<EmotiTheme>>
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined)

type ThemeProviderProps = {
  children: ReactNode
  initialTheme?: EmotiTheme
}

export function ThemeProvider({ children, initialTheme }: Readonly<ThemeProviderProps>) {
  const [theme, setTheme] = useState<EmotiTheme>(initialTheme ?? getThemeForAge(undefined))

  const value = useMemo(
    () => ({ theme, setTheme }),
    [theme],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext)

  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider')
  }

  return context
}
