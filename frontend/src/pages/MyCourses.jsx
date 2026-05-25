import { useEffect, useState } from 'react'
import api from '../api/axios'
import CourseCard from '../components/CourseCard'
import { Loader, AlertCircle } from 'lucide-react'

export default function MyCourses() {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [progress, setProgress] = useState({})

  useEffect(() => {
    fetchCourses()
  }, [])

  const fetchCourses = async () => {
    try {
      setLoading(true)
      const enrollmentsRes = await api.get('/courses/my-enrollments/')
      const enrolledCourses = enrollmentsRes.data.results || enrollmentsRes.data

      setCourses(enrolledCourses)

      // Fetch progress for each course
      const progressData = {}
      for (const enrollment of enrolledCourses) {
        try {
          const progressRes = await api.get(`/progress/course/${enrollment.course.id}/`)
          // Extract percent from response, handle both object and number returns
          const progressValue = typeof progressRes.data === 'object' ? progressRes.data.percent : progressRes.data
          progressData[enrollment.course.id] = progressValue || 0
        } catch (err) {
          progressData[enrollment.course.id] = 0
        }
      }
      setProgress(progressData)
    } catch (err) {
      setError('Failed to load your courses')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="heading-1 mb-2">My Courses</h1>
          <p className="text-text-secondary">Continue learning where you left off</p>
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
              <p className="text-text-muted">Loading your courses...</p>
            </div>
          </div>
        )}

        {/* Courses Grid */}
        {!loading && courses.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {courses.map((enrollment) => (
              <CourseCard
                key={enrollment.id}
                course={enrollment.course}
                showProgress={true}
                progressPercent={progress[enrollment.course.id] || 0}
                linkTo={`/course/${enrollment.course.id}`}
              />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && courses.length === 0 && (
          <div className="text-center py-12">
            <p className="text-text-muted mb-6">You haven't enrolled in any courses yet.</p>
            <a href="/browse" className="btn-primary inline-block">
              Browse Courses
            </a>
          </div>
        )}
      </div>
  )
}
