import { Outlet } from 'react-router-dom'
import Header from './Header'
import { useUniversity } from '@/context/UniversityContext'

export default function Layout() {
  const uni = useUniversity()

  return (
    <div className="flex min-h-screen flex-col dark:bg-slate-900">
      <Header />
      <main className="flex-1 dark:bg-slate-900">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <Outlet />
        </div>
      </main>
      <footer className={`border-t py-4 ${uni.isUniversal ? 'bg-universal border-transparent' : 'bg-white border-umd-gray-200 dark:bg-slate-800 dark:border-slate-600'}`}>
        <div className={`mx-auto max-w-7xl px-4 text-center text-sm sm:px-6 lg:px-8 ${uni.isUniversal ? 'text-white/90' : 'text-umd-gray-500 dark:text-slate-300'}`}>
          {uni.isUniversal
            ? <>&copy; {new Date().getFullYear()} University Snack Stalker &mdash; Fueling every campus! 🎓</>
            : <>&copy; {new Date().getFullYear()} {uni.shortName} Snack Stalker &mdash; Go {uni.mascot}! {uni.mascotEmoji}</>
          }
        </div>
      </footer>
    </div>
  )
}
