import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'
import Layout from '../components/Layout'
import { BarChart3, Users, BookOpen, TrendingUp, Loader, AlertCircle } from 'lucide-react'

export default function InstructorDashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/courses/')
        const courses = res.data.results || res.data
        const totalStudents = courses.reduce((sum, c) => sum + (c.student_count || 0), 0)
        const publishedCount = courses.filter((c) => c.status === 'published').length

        setStats({
          totalCourses: courses.length,
          publishedCourses: publishedCount,
          draftCourses: courses.length - publishedCount,
          totalStudents,
          averageRating: 4.8,
          revenue: (totalStudents * 49.99).toFixed(2),
        })
      } catch (err) {
        setError('Failed to load dashboard')
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
  }, [])

  return (
    <Layout>
      <div className="max-w-7xl mx-auto p-4 md:p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="heading-1 mb-2">Instructor Dashboard</h1>
            <p className="text-text-secondary">Monitor your courses and earnings</p>
          </div>
          <Link to="/instructor/courses" className="btn-primary">
            Manage Courses
          </Link>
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
              <p className="text-text-muted">Loading dashboard...</p>
            </div>
          </div>
        )}

        {/* Stats Grid */}
        {!loading && stats && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {/* Total Courses */}
              <div className="card">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-text-muted text-sm font-medium">Total Courses</h3>
                  <BookOpen size={20} className="text-amber-primary" />
                </div>
                <p className="heading-2">{stats.totalCourses}</p>
                <p className="text-xs text-text-muted mt-2">{stats.publishedCourses} published</p>
              </div>

              {/* Total Students */}
              <div className="card">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-text-muted text-sm font-medium">Total Students</h3>
                  <Users size={20} className="text-green-500" />
                </div>
                <p className="heading-2">{stats.totalStudents}</p>
                <p className="text-xs text-text-muted mt-2">across all courses</p>
              </div>

              {/* Average Rating */}
              <div className="card">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-text-muted text-sm font-medium">Average Rating</h3>
                  <TrendingUp size={20} className="text-blue-500" />
                </div>
                <p className="heading-2">{stats.averageRating}</p>
                <p className="text-xs text-text-muted mt-2">⭐ out of 5.0</p>
              </div>

              {/* Revenue */}
              <div className="card">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-text-muted text-sm font-medium">Revenue</h3>
                  <BarChart3 size={20} className="text-amber-primary" />
                </div>
                <p className="heading-2">${stats.revenue}</p>
                <p className="text-xs text-text-muted mt-2">estimated earnings</p>
              </div>
            </div>

            {/* Courses Overview */}
            <div className="card">
              <h2 className="heading-2 mb-6">Quick Stats</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-4 bg-bg-card rounded-button">
                  <p className="text-text-muted text-sm mb-2">Published</p>
                  <p className="heading-3 text-green-500">{stats.publishedCourses}</p>
                </div>
                <div className="p-4 bg-bg-card rounded-button">
                  <p className="text-text-muted text-sm mb-2">Draft</p>
                  <p className="heading-3 text-amber-primary">{stats.draftCourses}</p>
                </div>
                <div className="p-4 bg-bg-card rounded-button">
                  <p className="text-text-muted text-sm mb-2">Avg Students/Course</p>
                  <p className="heading-3">
                    {stats.totalCourses > 0
                      ? (stats.totalStudents / stats.totalCourses).toFixed(1)
                      : '0'}
                  </p>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </Layout>
  )
}
