import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'
import CourseCard from '../components/CourseCard'
import { Loader, AlertCircle } from 'lucide-react'

export default function StudentDashboard() {
  const [enrollments, setEnrollments] = useState([])
  const [recommendations, setRecommendations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [enrollmentsRes, recommendationsRes] = await Promise.all([
          api.get('/courses/my-enrollments/'),
          api.get('/courses/?limit=4'),
        ])
        setEnrollments(enrollmentsRes.data.results || enrollmentsRes.data)
        setRecommendations(recommendationsRes.data.results || recommendationsRes.data)
      } catch (err) {
        setError('Failed to load courses')
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin mb-4">
            <Loader size={40} className="text-amber-primary" />
          </div>
          <p className="text-text-muted">Loading your dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-bg-main">
      <div className="max-w-7xl mx-auto p-4 md:p-6">
        {/* Welcome Section */}
        <div className="mb-8 md:mb-12">
          <h1 className="heading-1 mb-2">Welcome back! 👋</h1>
          <p className="text-text-secondary">Continue your learning journey</p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-6 flex items-start gap-3 p-4 bg-error/10 border border-error rounded-card">
            <AlertCircle size={20} className="text-error flex-shrink-0 mt-0.5" />
            <p className="text-sm text-error">{error}</p>
          </div>
        )}

        {/* Continue Learning */}
        {enrollments.length > 0 && (
          <section className="mb-12">
            <h2 className="heading-2 mb-6">Continue Learning</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {enrollments.slice(0, 3).map((enrollment) => (
                <CourseCard
                  key={enrollment.id}
                  course={enrollment.course}
                  showProgress={true}
                  progressPercent={0}
                />
              ))}
            </div>
          </section>
        )}

        {/* My Courses */}
        {enrollments.length > 0 && (
          <section className="mb-12 pb-24 md:pb-0">
            <div className="flex items-center justify-between mb-6">
              <h2 className="heading-2">My Courses</h2>
              {enrollments.length > 3 && (
                <button
                  onClick={() => navigate('/my-courses')}
                  className="text-amber-primary hover:text-amber-hover text-sm font-medium"
                >
                  View All →
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {enrollments.map((enrollment) => (
                <CourseCard
                  key={enrollment.id}
                  course={enrollment.course}
                  showProgress={true}
                  progressPercent={0}
                />
              ))}
            </div>
          </section>
        )}

        {/* Recommended */}
        {recommendations.length > 0 && (
          <section>
            <h2 className="heading-2 mb-6">Recommended for You</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {recommendations.map((course) => (
                <CourseCard key={course.id} course={course} showProgress={false} />
              ))}
            </div>
          </section>
        )}

        {/* Empty State */}
        {enrollments.length === 0 && recommendations.length === 0 && (
          <div className="text-center py-12">
            <p className="text-text-muted mb-6">No courses yet. Start exploring!</p>
            <button onClick={() => navigate('/browse')} className="btn-primary">
              Browse Courses
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
