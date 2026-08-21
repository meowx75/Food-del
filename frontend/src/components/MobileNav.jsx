import { NavLink } from 'react-router-dom'

const items = [
  {
    label: 'Home',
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
    label: 'More',
    path: '/progress',
    icon: '📊',
  },
]

function MobileNav() {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-white/95 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">

      <div className="mx-auto flex max-w-md items-center justify-around py-2">

        {items.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 text-[10px] font-medium transition sm:text-xs ${
                isActive
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-slate-400 hover:text-slate-700'
              }`
            }
          >
            <span className="text-lg sm:text-xl">
              {item.icon}
            </span>

            <span className="truncate">
              {item.label}
            </span>
          </NavLink>
        ))}

      </div>

    </nav>
  )
}

export default MobileNav