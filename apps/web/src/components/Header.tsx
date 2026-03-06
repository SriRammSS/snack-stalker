import { Link, useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '@/store'
import { logout } from '@/store/slices/authSlice'
import { useUniversity } from '@/context/UniversityContext'
import { useTheme } from '@/context/ThemeContext'

export default function Header() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { user, isAuthenticated } = useAppSelector((state) => state.auth)
  const uni = useUniversity()
  const { theme, toggleTheme } = useTheme()

  const handleLogout = () => {
    dispatch(logout())
    navigate('/login')
  }

  // Display the user's full name (or "Administrator" for admin/super_admin)
  const displayName = (user?.role === 'admin' || user?.role === 'super_admin')
    ? 'Administrator'
    : user?.name ?? ''

  return (
    <header className={`${uni.isUniversal ? 'bg-universal' : 'bg-uni-primary'} shadow-lg`}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo / Brand */}
          <Link to="/" className="flex items-center gap-3 no-underline">
            <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${uni.isUniversal ? 'bg-white/20 backdrop-blur-sm' : 'bg-uni-secondary'}`}>
              <span className="text-lg font-bold text-uni-black">{uni.isUniversal ? '🎓' : uni.mascotEmoji}</span>
            </div>
            <div>
              <h1 className="text-lg font-bold leading-tight text-white">
                University Snack Stalker
              </h1>
              {!uni.isUniversal && (
                <p className="text-xs text-uni-secondary leading-none">
                  {uni.name}
                </p>
              )}
            </div>
          </Link>

          {/* Navigation */}
          <nav className="flex items-center gap-3">
            {/* Dark/Light mode toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              className="rounded-lg p-2 text-white/80 hover:bg-white/10 hover:text-white transition-colors cursor-pointer border-none"
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>
            {isAuthenticated ? (
              <>
                <span className="hidden sm:inline text-sm text-white/80">
                  {displayName}{' '}
                  <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${uni.isUniversal ? 'bg-white/20 text-white' : 'bg-uni-secondary text-uni-black'}`}>
                    {user?.role === 'super_admin' ? 'super admin' : user?.role}
                  </span>
                </span>
                {(user?.role === 'admin' || user?.role === 'super_admin') && (
                  <>
                    <Link
                      to="/sustainability"
                      className="text-sm font-medium text-white/90 hover:text-white transition-colors no-underline"
                    >
                      🌱 Sustainability
                    </Link>
                    <Link
                      to="/admin"
                      className="text-sm font-medium text-white/90 hover:text-white transition-colors no-underline"
                    >
                      Admin Panel
                    </Link>
                  </>
                )}
                {user?.role === 'student' && (
                  <>
                    <Link
                      to="/student"
                      className="text-sm font-medium text-white/90 hover:text-white transition-colors no-underline"
                    >
                      Dashboard
                    </Link>
                    <Link
                      to="/sustainability"
                      className="text-sm font-medium text-white/90 hover:text-white transition-colors no-underline"
                    >
                      🌱 Sustainability
                    </Link>
                    <Link
                      to="/map"
                      className="text-sm font-medium text-white/90 hover:text-white transition-colors no-underline"
                    >
                      Campus Map
                    </Link>
                  </>
                )}
                <button
                  onClick={handleLogout}
                  className="rounded-lg bg-white/10 px-3 py-1.5 text-sm font-medium text-white hover:bg-white/20 transition-colors cursor-pointer border-none"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="rounded-lg bg-white/20 px-4 py-1.5 text-sm font-bold text-white hover:bg-white/30 transition-colors no-underline"
              >
                Sign In
              </Link>
            )}
          </nav>
        </div>
      </div>
    </header>
  )
}
