import { NavLink, useNavigate } from 'react-router-dom'

import {
  logoutUser,
  clearAuthStorage,
} from '../services/authApi'

const menuItems = [
  {
    label: 'Dashboard',
    path: '/dashboard',
    icon: '🏠',
  },
  {
    label: 'Schedule',
    path: '/schedule',
    icon: '📅',
  },
  {
    label: 'Assignments',
    path: '/assignments',
    icon: '📝',
  },
  {
    label: 'Calendar',
    path: '/calendar',
    icon: '🗓️',
  },
  {
    label: 'Progress',
    path: '/progress',
    icon: '📊',
  },
]

const bottomItems = [
  {
    label: 'Profile',
    path: '/profile',
    icon: '👤',
  },
  {
    label: 'Notifications',
    path: '/notifications',
    icon: '🔔',
  },
  {
    label: 'Settings',
    path: '/settings',
    icon: '⚙️',
  },
]

function Sidebar() {
  const navigate = useNavigate()

  const handleLogout = async () => {
    try {
      await logoutUser()
    } catch (error) {
      console.error(
        'Logout error:',
        error
      )
    } finally {
      // ล้างเฉพาะข้อมูล Auth
      clearAuthStorage()

      // ไป Login
      navigate(
        '/login',
        {
          replace: true,
        }
      )
    }
  }

  return (
    <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-slate-200 lg:bg-white">

      {/* Logo */}

      <div className="flex h-20 shrink-0 items-center border-b border-slate-100 px-6">

        <div className="flex items-center gap-3">

          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-xl">
            📚
          </div>

          <div>

            <h1 className="text-lg font-bold text-slate-900">
              StudyMate
            </h1>

            <p className="text-xs text-slate-400">
              Study smarter
            </p>

          </div>

        </div>

      </div>

      {/* Navigation */}

      <nav className="flex-1 overflow-y-auto px-4 py-6">

        <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Main Menu
        </p>

        <div className="space-y-1">

          {menuItems.map(
            (item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({
                  isActive,
                }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                    isActive
                      ? 'bg-blue-50 text-blue-600'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`
                }
              >
                <span className="text-lg">
                  {item.icon}
                </span>

                <span>
                  {item.label}
                </span>
              </NavLink>
            )
          )}

        </div>

        <p className="mb-3 mt-8 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Account
        </p>

        <div className="space-y-1">

          {bottomItems.map(
            (item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({
                  isActive,
                }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                    isActive
                      ? 'bg-blue-50 text-blue-600'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`
                }
              >
                <span className="text-lg">
                  {item.icon}
                </span>

                <span>
                  {item.label}
                </span>
              </NavLink>
            )
          )}

        </div>

      </nav>

      {/* Logout */}

      <div className="border-t border-slate-100 p-4">

        <button
          type="button"
          onClick={handleLogout}
          className="mb-3 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-red-600 transition hover:bg-red-50"
        >
          <span className="text-lg">
            🚪
          </span>

          <span>
            Logout
          </span>
        </button>

        <div className="rounded-xl bg-slate-50 p-4">

          <p className="text-xs font-medium text-slate-500">
            StudyMate
          </p>

          <p className="mt-1 text-xs text-slate-400">
            Keep learning 🚀
          </p>

        </div>

      </div>

    </aside>
  )
}

export default Sidebar