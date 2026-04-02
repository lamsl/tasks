import { Link, NavLink, Outlet } from 'react-router-dom'
import clsx from 'clsx'

const navItems = [
  { to: '/dashboard',      label: 'Dashboard' },
  { to: '/tasks/my',       label: 'My Tasks' },
  { to: '/tasks/bu',       label: 'BU Tasks' },
  { to: '/tasks/all',      label: 'All Tasks' },
  { to: '/request-forms',  label: 'Request Forms' },
  { to: '/form-templates', label: 'Form Templates' },
  { to: '/audit',          label: 'Audit Log' },
]

export function AppLayout() {
  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <aside className="w-60 bg-gray-900 text-white flex flex-col flex-shrink-0">
        <div className="px-6 py-5 border-b border-gray-700">
          <Link to="/" className="text-lg font-bold tracking-tight">RequestForms</Link>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-0.5">
          {navItems.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                clsx('flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-brand-600 text-white'
                    : 'text-gray-300 hover:bg-gray-800 hover:text-white')
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-gray-200 px-8 py-4 flex items-center justify-between">
          <h1 className="text-base font-medium text-gray-500">Request Management</h1>
          <div className="text-sm text-gray-600">Logged in</div>
        </header>
        <main className="flex-1 overflow-auto p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
