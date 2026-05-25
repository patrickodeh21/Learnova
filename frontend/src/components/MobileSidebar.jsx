import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  BookOpen,
  Search,
  Heart,
  User,
  BarChart3,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function MobileSidebar() {
  const { user } = useAuth()

  const studentItems = [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Home' },
    { to: '/my-courses', icon: BookOpen, label: 'Courses' },
    { to: '/browse', icon: Search, label: 'Browse' },
    { to: '/wishlist', icon: Heart, label: 'Wishlist' },
    { to: '/profile', icon: User, label: 'Profile' },
  ]

  const instructorItems = [
    { to: '/instructor', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/instructor/courses', icon: BookOpen, label: 'Courses' },
    { to: '/instructor/analytics', icon: BarChart3, label: 'Analytics' },
    { to: '/profile', icon: User, label: 'Profile' },
  ]

  const items = user?.role === 'instructor' ? instructorItems : studentItems

  return (
    <div className="bg-bg-secondary border-t border-border-default flex justify-around h-20 safe-bottom">
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) =>
            `flex flex-col items-center justify-center flex-1 py-2 transition-colors duration-200 ${
              isActive
                ? 'text-amber-primary border-t-2 border-amber-primary'
                : 'text-text-muted hover:text-text-primary'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <item.icon size={24} className={isActive ? 'text-amber-primary' : ''} />
              <span className="text-xs mt-1">{item.label}</span>
            </>
          )}
        </NavLink>
      ))}
    </div>
  )
}
