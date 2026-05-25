import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import api from '../api/axios'
import { Loader, User, Mail, FileText } from 'lucide-react'

export default function Profile() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { showSuccess, showError } = useToast()
  const [loading, setLoading] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    email: user?.email || '',
    bio: user?.bio || '',
  })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      await api.put('/auth/me/', formData)
      showSuccess('Profile updated successfully!')
      setIsEditing(false)
    } catch (err) {
      showError('Failed to update profile')
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteAccount = async () => {
    if (!window.confirm('Are you sure you want to delete your account? This cannot be undone.')) return

    try {
      await api.delete('/auth/me/')
      showSuccess('Account deleted')
      logout()
      navigate('/login')
    } catch (err) {
      showError('Failed to delete account')
    }
  }

  return (
    <div className="max-w-2xl mx-auto p-4 md:p-6">
        <div className="mb-8">
          <h1 className="heading-1 mb-2">Profile</h1>
          <p className="text-text-secondary">Manage your account information</p>
        </div>

        <div className="card">
          {/* Avatar */}
          <div className="flex items-center gap-4 mb-6 pb-6 border-b border-border-default">
            <div className="w-16 h-16 rounded-full bg-amber-primary/20 flex items-center justify-center">
              <span className="text-2xl font-bold text-amber-primary">
                {user?.first_name?.charAt(0) || user?.username?.charAt(0)}
              </span>
            </div>
            <div>
              <p className="text-lg font-semibold text-text-primary">{user?.first_name || user?.username}</p>
              <p className="text-sm text-text-muted">{user?.role}</p>
            </div>
          </div>

          {/* Edit/View Mode */}
          {isEditing ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="label mb-2">First Name</label>
                  <input
                    type="text"
                    value={formData.first_name}
                    onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                    className="input-base"
                  />
                </div>
                <div>
                  <label className="label mb-2">Last Name</label>
                  <input
                    type="text"
                    value={formData.last_name}
                    onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                    className="input-base"
                  />
                </div>
              </div>

              <div>
                <label className="label mb-2">Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="input-base"
                />
              </div>

              <div>
                <label className="label mb-2">Bio</label>
                <textarea
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  placeholder="Tell us about yourself..."
                  rows="4"
                  className="input-base"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button type="submit" disabled={loading} className="btn-primary">
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
                <button type="button" onClick={() => setIsEditing(false)} className="btn-secondary">
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-6">
              <div>
                <p className="text-sm text-text-muted mb-1">Username</p>
                <p className="text-text-primary font-medium">{user?.username}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <p className="text-sm text-text-muted mb-1">First Name</p>
                  <p className="text-text-primary font-medium">{user?.first_name}</p>
                </div>
                <div>
                  <p className="text-sm text-text-muted mb-1">Last Name</p>
                  <p className="text-text-primary font-medium">{user?.last_name}</p>
                </div>
              </div>

              <div>
                <p className="text-sm text-text-muted mb-1">Email</p>
                <p className="text-text-primary font-medium">{user?.email}</p>
              </div>

              <div>
                <p className="text-sm text-text-muted mb-1">Bio</p>
                <p className="text-text-primary font-medium">{user?.bio || 'No bio yet'}</p>
              </div>

              <button onClick={() => setIsEditing(true)} className="btn-primary">
                Edit Profile
              </button>
            </div>
          )}
        </div>

        {/* Danger Zone */}
        <div className="card bg-red-500/5 border border-red-500/20 mt-8">
          <h3 className="heading-3 text-red-400 mb-4">Danger Zone</h3>
          <p className="text-text-secondary text-sm mb-4">
            Deleting your account is permanent and cannot be undone.
          </p>
          <button onClick={handleDeleteAccount} className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-button text-sm font-medium transition-colors">
            Delete Account
          </button>
        </div>
      </div>
  )
}
