import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  BookOpen,
  Search,
  Heart,
  Award,
  MessageSquare,
  Settings,
  LogOut,
  Zap,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

export default function Sidebar() {
  const { user, logout } = useAuth()
  const { showSuccess } = useToast()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    showSuccess('Logged out successfully')
    navigate('/login')
  }

  const studentNavItems = [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/my-courses', icon: BookOpen, label: 'My Courses' },
    { to: '/browse', icon: Search, label: 'Browse' },
    { to: '/wishlist', icon: Heart, label: 'Wishlist' },
    { to: '/certificates', icon: Award, label: 'Certificates' },
    { to: '/messages', icon: MessageSquare, label: 'Messages' },
  ]

  const instructorNavItems = [
    { to: '/instructor', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/instructor/courses', icon: BookOpen, label: 'My Courses' },
    { to: '/instructor/analytics', icon: Zap, label: 'Analytics' },
  ]

  const navItems = user?.role === 'instructor' ? instructorNavItems : studentNavItems

  return (
    <div className="w-full bg-bg-secondary border-r border-border-default flex flex-col h-full">
      {/* Logo */}
      <div className="p-6 border-b border-border-default">
        <div className="flex items-center gap-3">
          <img src="/logo.png" alt="Learnova" className="w-10 h-10" />
          <span className="text-xl font-bold text-text-primary">Learnova</span>
        </div>
      </div>

      {/* Navigation Items */}
      <nav className="flex-1 overflow-y-auto p-4 space-y-2">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-button text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-bg-card-hover text-amber-primary border-l-2 border-amber-primary'
                  : 'text-text-muted hover:text-text-primary hover:bg-bg-card-hover'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <item.icon size={20} className={isActive ? 'text-amber-primary' : ''} />
                <span>{item.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Divider */}
      <div className="px-4">
        <div className="h-px bg-border-default"></div>
      </div>

      {/* Settings & User Section */}
      <div className="p-4 border-t border-border-default space-y-2">
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `flex items-center gap-3 px-4 py-3 rounded-button text-sm font-medium transition-all duration-200 ${
              isActive
                ? 'bg-bg-card-hover text-amber-primary'
                : 'text-text-muted hover:text-text-primary hover:bg-bg-card-hover'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <Settings size={20} className={isActive ? 'text-amber-primary' : ''} />
              <span>Settings</span>
            </>
          )}
        </NavLink>

        {/* User Profile */}
        {user && (
          <div className="bg-bg-card rounded-button p-3 border border-border-default">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-amber-primary/20 flex items-center justify-center">
                <span className="text-amber-primary font-semibold">
                  {user.first_name?.charAt(0) || user.username?.charAt(0)}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-text-primary truncate">
                  {user.first_name || user.username}
                </p>
                <p className="text-xs text-text-muted truncate">{user.email}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-button text-sm font-medium transition-colors duration-200"
            >
              <LogOut size={16} />
              Logout
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
