import { Link } from 'react-router-dom'
import { Bell, Search } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user } = useAuth()

  return (
    <nav className="bg-bg-secondary/75 backdrop-blur border-b border-border-default px-4 py-3">
      <div className="flex items-center justify-between gap-4">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 flex-shrink-0">
          <img src="/logo.png" alt="Learnova" className="w-8 h-8" />
          <span className="text-sm font-bold text-text-primary hidden sm:inline">Learnova</span>
        </Link>

        {/* Search (hidden on very small screens) */}
        <div className="flex-1 max-w-xs hidden sm:flex">
          <div className="relative w-full">
            <Search size={18} className="absolute left-3 top-2.5 text-text-muted" />
            <input
              type="text"
              placeholder="Search courses..."
              className="input-base pl-10 py-2 text-sm"
            />
          </div>
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-3">
          <button className="p-2 hover:bg-bg-card rounded-button transition-colors duration-200">
            <Bell size={20} className="text-text-muted hover:text-text-primary" />
          </button>
        </div>
      </div>
    </nav>
  )
}
