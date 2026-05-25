import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { Bell, Lock, Eye, LogOut } from 'lucide-react'

export default function Settings() {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const { showSuccess } = useToast()
  const [settings, setSettings] = useState({
    notifications: true,
    emailUpdates: true,
    showProfile: true,
  })

  const handleLogout = () => {
    logout()
    showSuccess('Logged out successfully')
    navigate('/login')
  }

  return (
    <div className="max-w-2xl mx-auto p-4 md:p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="heading-1 mb-2">Settings</h1>
          <p className="text-text-secondary">Manage your account preferences</p>
        </div>

        {/* Notifications */}
        <div className="card mb-6">
          <h3 className="heading-3 mb-6 flex items-center gap-2">
            <Bell size={20} className="text-amber-primary" />
            Notifications
          </h3>
          <div className="space-y-4">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.notifications}
                onChange={(e) => setSettings({ ...settings, notifications: e.target.checked })}
                className="w-5 h-5"
              />
              <span className="text-text-primary">Enable push notifications</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.emailUpdates}
                onChange={(e) => setSettings({ ...settings, emailUpdates: e.target.checked })}
                className="w-5 h-5"
              />
              <span className="text-text-primary">Receive email updates</span>
            </label>
          </div>
        </div>

        {/* Privacy */}
        <div className="card mb-6">
          <h3 className="heading-3 mb-6 flex items-center gap-2">
            <Eye size={20} className="text-amber-primary" />
            Privacy
          </h3>
          <div className="space-y-4">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.showProfile}
                onChange={(e) => setSettings({ ...settings, showProfile: e.target.checked })}
                className="w-5 h-5"
              />
              <span className="text-text-primary">Make profile visible to other users</span>
            </label>
          </div>
        </div>

        {/* Security */}
        <div className="card mb-6">
          <h3 className="heading-3 mb-6 flex items-center gap-2">
            <Lock size={20} className="text-amber-primary" />
            Security
          </h3>
          <button className="btn-secondary">Change Password</button>
        </div>

        {/* Logout */}
        <div className="card bg-red-500/5 border border-red-500/20">
          <h3 className="heading-3 mb-4 flex items-center gap-2">
            <LogOut size={20} className="text-red-400" />
            <span className="text-red-400">Session</span>
          </h3>
          <button onClick={handleLogout} className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-button text-sm font-medium transition-colors">
            Logout
          </button>
        </div>
      </div>
  )
}
