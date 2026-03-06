import { createContext, useContext, useEffect, useMemo } from 'react'
import { useAppSelector } from '@/store'

// ── Types ──

export interface UniversityTheme {
  id: string
  name: string
  shortName: string
  mascot: string
  mascotEmoji: string
  primaryColor: string
  secondaryColor: string
  primaryDark: string
  secondaryDark: string
  campusLat: number
  campusLng: number
  campusZoom: number
  /** true when no specific university applies (login page, super_admin) */
  isUniversal: boolean
}

// ── Default (UMD) fallback ──

const UNIVERSAL_DEFAULTS: UniversityTheme = {
  id: '',
  name: 'University Snack Stalker',
  shortName: 'University',
  mascot: 'Mascots',
  mascotEmoji: '🎓',
  primaryColor: '#E21833',
  secondaryColor: '#FFD200',
  primaryDark: '#B5102A',
  secondaryDark: '#E6BD00',
  campusLat: 38.9897,
  campusLng: -76.9426,
  campusZoom: 16,
  isUniversal: true,
}

// ── Context ──

const UniversityContext = createContext<UniversityTheme>(UNIVERSAL_DEFAULTS)

export function useUniversity(): UniversityTheme {
  return useContext(UniversityContext)
}

// ── Provider ──

export function UniversityProvider({ children }: { children: React.ReactNode }) {
  const user = useAppSelector((s) => s.auth.user)
  const university = user?.university
  const isSuperAdmin = user?.role === 'super_admin'

  const theme: UniversityTheme = useMemo(() => {
    // No user or super_admin → universal mode (gradient)
    if (!university || isSuperAdmin) {
      if (isSuperAdmin && university) {
        // Super admin still needs a valid campus to fall back on for map, etc.
        return {
          id: university.id,
          name: university.name,
          shortName: university.shortName,
          mascot: university.mascot ?? UNIVERSAL_DEFAULTS.mascot,
          mascotEmoji: university.mascotEmoji ?? UNIVERSAL_DEFAULTS.mascotEmoji,
          primaryColor: university.primaryColor,
          secondaryColor: university.secondaryColor,
          primaryDark: university.primaryDark ?? UNIVERSAL_DEFAULTS.primaryDark,
          secondaryDark: university.secondaryDark ?? UNIVERSAL_DEFAULTS.secondaryDark,
          campusLat: university.campusLat,
          campusLng: university.campusLng,
          campusZoom: university.campusZoom,
          isUniversal: true,
        }
      }
      return UNIVERSAL_DEFAULTS
    }
    return {
      id: university.id,
      name: university.name,
      shortName: university.shortName,
      mascot: university.mascot ?? UNIVERSAL_DEFAULTS.mascot,
      mascotEmoji: university.mascotEmoji ?? UNIVERSAL_DEFAULTS.mascotEmoji,
      primaryColor: university.primaryColor,
      secondaryColor: university.secondaryColor,
      primaryDark: university.primaryDark ?? UNIVERSAL_DEFAULTS.primaryDark,
      secondaryDark: university.secondaryDark ?? UNIVERSAL_DEFAULTS.secondaryDark,
      campusLat: university.campusLat,
      campusLng: university.campusLng,
      campusZoom: university.campusZoom,
      isUniversal: false,
    }
  }, [university, isSuperAdmin])

  // Sync CSS custom properties on :root whenever theme changes
  useEffect(() => {
    const root = document.documentElement.style
    root.setProperty('--color-uni-primary', theme.primaryColor)
    root.setProperty('--color-uni-primary-dark', theme.primaryDark)
    root.setProperty('--color-uni-secondary', theme.secondaryColor)
    root.setProperty('--color-uni-secondary-dark', theme.secondaryDark)
  }, [theme])

  return (
    <UniversityContext.Provider value={theme}>
      {children}
    </UniversityContext.Provider>
  )
}

export default UniversityContext
