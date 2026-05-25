import { useEffect, useState } from 'react'
import api from '../api/axios'
import { useToast } from '../context/ToastContext'
import CourseCard from '../components/CourseCard'
import { Heart, Loader, AlertCircle } from 'lucide-react'

export default function Wishlist() {
  const [wishlist, setWishlist] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const { showSuccess } = useToast()

  useEffect(() => {
    fetchWishlist()
  }, [])

  const fetchWishlist = async () => {
    try {
      setLoading(true)
      // For now, show all courses. In production, you'd have a wishlist endpoint
      const res = await api.get('/courses/?limit=8')
      setWishlist(res.data.results || res.data)
    } catch (err) {
      setError('Failed to load wishlist')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const removeFromWishlist = (courseId) => {
    setWishlist(wishlist.filter((c) => c.id !== courseId))
    showSuccess('Removed from wishlist')
  }

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="heading-1 mb-2">My Wishlist</h1>
          <p className="text-text-secondary">Save courses for later</p>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 flex items-start gap-3 p-4 bg-error/10 border border-error rounded-card">
            <AlertCircle size={20} className="text-error flex-shrink-0 mt-0.5" />
            <p className="text-sm text-error">{error}</p>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <Loader className="animate-spin mx-auto mb-4 text-amber-primary" size={40} />
              <p className="text-text-muted">Loading wishlist...</p>
            </div>
          </div>
        )}

        {/* Wishlist Grid */}
        {!loading && wishlist.length > 0 && (
          <div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
              {wishlist.map((course) => (
                <div key={course.id} className="relative">
                  <CourseCard course={course} showProgress={false} />
                  <button
                    onClick={() => removeFromWishlist(course.id)}
                    className="absolute top-3 right-3 p-2 bg-red-500/20 hover:bg-red-500/30 rounded-button transition-colors text-red-400"
                  >
                    <Heart size={18} fill="currentColor" />
                  </button>
                </div>
              ))}
            </div>
            <div className="text-center">
              <p className="text-text-muted">You have {wishlist.length} courses in your wishlist</p>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!loading && wishlist.length === 0 && (
          <div className="text-center py-12">
            <Heart size={48} className="mx-auto mb-4 text-text-muted opacity-50" />
            <p className="text-text-muted mb-6">Your wishlist is empty</p>
            <a href="/browse" className="btn-primary inline-block">
              Browse Courses
            </a>
          </div>
        )}
      </div>
  )
}
