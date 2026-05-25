import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { LogIn } from 'lucide-react'

export default function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const { login } = useAuth()
  const { showSuccess, showError } = useToast()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const user = await login(username, password)
      showSuccess(`Welcome back, ${user.username}!`)
      if (user.role === 'instructor') {
        navigate('/instructor')
      } else {
        navigate('/dashboard')
      }
    } catch (err) {
      const errorMsg = err.response?.data?.detail || 'Login failed. Please try again.'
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
          <h1 className="heading-2">Welcome back</h1>
          <p className="text-text-muted mt-2">Sign in to your Learnova account</p>
        </div>

        {/* Form Card */}
        <form onSubmit={handleSubmit} className="card space-y-4">
          {/* Username */}
          <div>
            <label className="label mb-2">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
              className="input-base"
              required
            />
          </div>

          {/* Password */}
          <div>
            <label className="label mb-2">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="input-base"
              required
            />
          </div>

          {/* Submit Button */}
          <button type="submit" disabled={isLoading} className="btn-primary w-full justify-center">
            {isLoading ? (
              <>
                <div className="animate-spin mr-2">
                  <LogIn size={18} />
                </div>
                Signing in...
              </>
            ) : (
              <>
                <LogIn size={18} />
                Sign In
              </>
            )}
          </button>

          {/* Divider */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border-default"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-bg-card text-text-muted">Don't have an account?</span>
            </div>
          </div>

          {/* Register Link */}
          <Link to="/register" className="btn-secondary w-full text-center">
            Create Account
          </Link>
        </form>

        {/* Demo Credentials */}
        <div className="mt-6 p-4 bg-bg-card rounded-card border border-border-default text-center text-sm">
          <p className="text-text-muted mb-2">Demo Credentials:</p>
          <p className="text-text-secondary font-mono text-xs mb-1">Student: student1 / password123</p>
          <p className="text-text-secondary font-mono text-xs">Instructor: instructor1 / password123</p>
        </div>
      </div>
    </div>
  )
}
