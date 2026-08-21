
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

function Topbar() {
  const [user, setUser] = useState(() => {
    try {
      const storedUser =
        localStorage.getItem('studymate_user')

      return storedUser
        ? JSON.parse(storedUser)
        : null
    } catch (error) {
      console.error(
        'Failed to load user:',
        error
      )

      return null
    }
  })

  // ========================================
  // SYNC USER DATA
  // ========================================

  useEffect(() => {
    const loadUser = () => {
      try {
        const storedUser =
          localStorage.getItem('studymate_user')

        setUser(
          storedUser
            ? JSON.parse(storedUser)
            : null
        )
      } catch (error) {
        console.error(
          'Failed to sync user:',
          error
        )

        setUser(null)
      }
    }

    // โหลดอีกครั้งตอน component mount
    loadUser()

    // รองรับการเปลี่ยน user จากส่วนอื่นของแอป
    window.addEventListener(
      'userUpdated',
      loadUser
    )

    window.addEventListener(
      'storage',
      loadUser
    )

    return () => {
      window.removeEventListener(
        'userUpdated',
        loadUser
      )

      window.removeEventListener(
        'storage',
        loadUser
      )
    }
  }, [])

  // ========================================
  // USER DISPLAY
  // ========================================

  const displayName =
    user?.user_metadata?.name?.trim() ||
    user?.name?.trim() ||
    user?.email?.split('@')[0] ||
    'Student'

  const displayEmail =
    user?.email || 'student@example.com'

  const avatarLetter =
    displayName.charAt(0).toUpperCase() || 'U'

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">

      <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">

        {/* Left */}

        <div className="min-w-0">
          <h2 className="truncate text-base font-semibold text-slate-900 sm:text-lg">
            StudyMate
          </h2>
        </div>

        {/* Right */}

        <div className="flex shrink-0 items-center gap-2 sm:gap-4">

          {/* Search */}

          <div className="hidden md:block">
            <div className="flex w-56 items-center rounded-xl bg-slate-100 px-3 py-2 lg:w-64">

              <span className="mr-2 text-slate-400">
                🔍
              </span>

              <input
                type="text"
                placeholder="Search..."
                className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
              />

            </div>
          </div>

          {/* Notifications */}

          <Link
            to="/notifications"
            className="relative flex h-10 w-10 items-center justify-center rounded-xl text-lg text-slate-600 transition hover:bg-slate-100"
            aria-label="Notifications"
          >
            🔔
          </Link>

          {/* Profile */}

          <Link
            to="/profile"
            className="flex items-center gap-2 rounded-xl p-1.5 transition hover:bg-slate-100"
          >

            {/* Avatar */}

            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-600">
              {avatarLetter}
            </div>

            {/* User information */}

            <div className="hidden text-left sm:block">

              <p className="max-w-32 truncate text-sm font-semibold text-slate-800">
                {displayName}
              </p>

              <p className="max-w-32 truncate text-xs text-slate-400">
                {displayEmail}
              </p>

            </div>

          </Link>

        </div>

      </div>

    </header>
  )
}

export default Topbar

