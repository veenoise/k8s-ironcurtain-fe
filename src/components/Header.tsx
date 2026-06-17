import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function Header() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  const isAdmin = user?.role === 'admin'

  const navItems = [
    { to: '/login', label: '[1] AUTHENTICATE', match: '/login' },
    { to: '/challenges', label: '[2] DECRYPTS', match: '/challenges' },
    { to: '/scoreboard', label: '[3] SCOREBOARD', match: '/scoreboard' },
  ]

  async function handleLogout() {
    await logout()
    navigate('/login')
  }

  return (
    <header className="w-full top-0 border-b-4 border-double border-primary-fixed-dim bg-background z-50">
      <div className="flex justify-between items-center w-full px-8 py-2">
        <div className="font-headline-md text-headline-md text-primary-fixed font-bold tracking-tighter" style={{ textShadow: '0 0 8px rgba(118,255,101,0.8), 0 0 12px rgba(118,255,101,0.4)' }}>
          IRON_CURTAIN
        </div>
        <nav className="hidden md:flex gap-4 font-body-md text-body-md uppercase tracking-widest items-center">
          {navItems.map((item) => {
            const isActive = location.pathname === item.match
            return (
              <Link
                key={item.to}
                to={item.to}
                className={
                  isActive
                    ? 'bg-primary-fixed text-on-primary-fixed font-bold px-2 cursor-crosshair transition-none p-1'
                    : 'text-primary-fixed-dim opacity-80 hover:opacity-100 hover:bg-primary-fixed hover:text-on-primary-fixed cursor-crosshair transition-none p-1'
                }
              >
                {item.label}
              </Link>
            )
          })}
          {isAdmin && (
            <Link
              to="/admin"
              className={`font-bold px-3 py-1 cursor-crosshair transition-none border ${
                location.pathname === '/admin'
                  ? 'bg-error text-on-error border-error'
                  : 'text-error border-error hover:bg-error hover:text-on-error'
              }`}
            >
              [ ADMIN ]
            </Link>
          )}
        </nav>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="bg-primary-container text-on-primary-container px-3 py-1 font-bold text-label-md">
              {user ? user.username : 'NODE_04_ONLINE'}
            </div>
            {user && (
              <button
                onClick={handleLogout}
                className="border border-error text-error px-2 py-1 font-bold text-label-sm uppercase cursor-crosshair hover:bg-error hover:text-on-error transition-none"
              >
                LOGOUT
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
