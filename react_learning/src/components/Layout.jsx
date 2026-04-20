import { NavLink, Outlet } from 'react-router-dom'

function SidebarLink({ to, label }) {
  return (
    <NavLink
      to={to}
      end
      className={({ isActive }) =>
        [
          'flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap',
          'transition-all duration-300',
          'text-zinc-300 hover:text-zinc-100 hover:bg-white/5 hover:-translate-y-0.5',
          'hover:shadow-[0_0_0_1px_rgba(255,255,255,0.06),0_14px_30px_-16px_rgba(99,102,241,0.35)]',
          isActive
            ? 'bg-white/10 text-zinc-50 shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_14px_30px_-18px_rgba(99,102,241,0.35)]'
            : '',
        ].join(' ')
      }
    >
      <span className="truncate">{label}</span>
    </NavLink>
  )
}

export default function Layout() {
  return (
    <div className="min-h-screen text-zinc-100">
      <div className="flex flex-col md:flex-row min-h-screen">
        <aside
          className={[
            'w-full',
            'border-b border-white/10 bg-white/5 backdrop-blur-md',
            'md:fixed md:left-0 md:top-0 md:h-screen md:w-64 md:border-b-0 md:border-r',
          ].join(' ')}
        >
          <div className="p-4 flex flex-col gap-3 md:gap-4 md:h-full">
            <div className="flex items-center justify-between md:block px-1">
              <div>
                <div className="text-sm font-semibold tracking-tight text-zinc-50">
                  Second Brain
                </div>
                <div className="text-xs text-zinc-400">
                  Decision OS
                  <span className="ml-2 text-[10px] text-indigo-200/80">
                    • calibrated
                  </span>
                </div>
              </div>
              <div className="hidden md:block text-xs text-zinc-500">
                v0.1 • Initialized
              </div>
            </div>

            <nav className="flex flex-row gap-1 overflow-x-auto pb-1 md:pb-0 md:flex-col md:overflow-visible">
              <SidebarLink to="/" label="Dashboard" />
              <SidebarLink to="/log" label="Log Decision" />
              <SidebarLink to="/history" label="Decision History" />
            </nav>

            <div className="md:mt-auto px-1 text-xs text-zinc-500 md:hidden">
              v0.1 • Initialized
            </div>
          </div>
        </aside>

        <main className="w-full flex-1 min-h-screen md:ml-64">
          <div className="mx-auto w-full max-w-5xl p-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}

