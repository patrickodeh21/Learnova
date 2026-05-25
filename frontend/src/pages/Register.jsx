import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { UserPlus } from 'lucide-react'

export default function Register() {
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    username: '',
    email: '',
    password: '',
    role: 'student',
  })
  const [isLoading, setIsLoading] = useState(false)
  const { register } = useAuth()
  const { showSuccess, showError } = useToast()
  const navigate = useNavigate()

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      await register(formData)
      showSuccess(`Account created successfully! Welcome, ${formData.first_name}!`)
      const nextPath = formData.role === 'instructor' ? '/instructor' : '/dashboard'
      navigate(nextPath)
    } catch (err) {
      const errorMsg = err.response?.data?.detail || 'Registration failed. Please try again.'
      showError(errorMsg)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-bg-main flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <img src="/logo.png" alt="Learnova" className="w-16 h-16 mx-auto mb-4" />
          <h1 className="heading-2">Create Account</h1>
          <p className="text-text-muted mt-2">Join Learnova and start learning</p>
        </div>

        {/* Form Card */}
        <form onSubmit={handleSubmit} className="card space-y-4">
          {/* Name Fields */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label mb-2">First Name</label>
              <input
                type="text"
                name="first_name"
                value={formData.first_name}
                onChange={handleChange}
                placeholder="John"
                className="input-base"
                required
              />
            </div>
            <div>
              <label className="label mb-2">Last Name</label>
              <input
                type="text"
                name="last_name"
                value={formData.last_name}
                onChange={handleChange}
                placeholder="Doe"
                className="input-base"
                required
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="label mb-2">Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="john@example.com"
              className="input-base"
              required
            />
          </div>

          {/* Username */}
          <div>
            <label className="label mb-2">Username</label>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              placeholder="johndoe"
              className="input-base"
              required
            />
          </div>

          {/* Password */}
          <div>
            <label className="label mb-2">Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="At least 8 characters"
              className="input-base"
              minLength="8"
              required
            />
          </div>

          {/* Role Selection */}
          <div>
            <label className="label mb-2">I am a</label>
            <div className="grid grid-cols-2 gap-3">
              {[
                { value: 'student', label: 'Student' },
                { value: 'instructor', label: 'Instructor' },
              ].map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setFormData({ ...formData, role: option.value })}
                  className={`py-3 rounded-button font-medium transition-all duration-200 ${
                    formData.role === option.value
                      ? 'bg-amber-primary text-bg-main'
                      : 'bg-bg-card-hover border border-border-default text-text-primary hover:border-amber-primary'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          {/* Submit Button */}
          <button type="submit" disabled={isLoading} className="btn-primary w-full justify-center">
            {isLoading ? (
              <>
                <div className="animate-spin mr-2">
                  <UserPlus size={18} />
                </div>
                Creating account...
              </>
            ) : (
              <>
                <UserPlus size={18} />
                Create Account
              </>
            )}
          </button>

          {/* Login Link */}
          <div className="text-center">
            <span className="text-text-muted text-sm">Already have an account? </span>
            <Link to="/login" className="text-amber-primary hover:text-amber-hover font-medium text-sm">
              Sign in
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}
