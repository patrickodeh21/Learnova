import { useEffect, useState } from 'react'
import api from '../api/axios'
import Layout from '../components/Layout'
import { BarChart3, TrendingUp, Users, Eye } from 'lucide-react'

export default function Analytics() {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await api.get('/courses/')
        setCourses(res.data.results || res.data)
      } finally {
        setLoading(false)
      }
    }

    fetchCourses()
  }, [])

  return (
    <Layout>
      <div className="max-w-7xl mx-auto p-4 md:p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="heading-1 mb-2">Analytics</h1>
          <p className="text-text-secondary">Detailed insights about your courses</p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="card">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-text-muted text-sm">Total Views</h3>
              <Eye size={20} className="text-blue-500" />
            </div>
            <p className="heading-2">
              {courses.reduce((sum, c) => sum + (c.lecture_count * c.student_count || 0), 0)}
            </p>
          </div>

          <div className="card">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-text-muted text-sm">Enrollments</h3>
              <Users size={20} className="text-green-500" />
            </div>
            <p className="heading-2">{courses.reduce((sum, c) => sum + c.student_count, 0)}</p>
          </div>

          <div className="card">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-text-muted text-sm">Avg Completion</h3>
              <TrendingUp size={20} className="text-amber-primary" />
            </div>
            <p className="heading-2">0%</p>
          </div>

          <div className="card">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-text-muted text-sm">Engagement</h3>
              <BarChart3 size={20} className="text-purple-500" />
            </div>
            <p className="heading-2">0%</p>
          </div>
        </div>

        {/* Courses Table */}
        <div className="card overflow-hidden">
          <h2 className="heading-2 mb-6 px-6 pt-6">Course Performance</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-bg-card border-b border-border-default">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-text-primary">Course</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-text-primary">Enrolled</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-text-primary">
                    Completion %
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-text-primary">Rating</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-text-primary">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-default">
                {courses.map((course) => (
                  <tr key={course.id} className="hover:bg-bg-card/50 transition-colors">
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-medium text-text-primary">{course.title}</p>
                        <p className="text-xs text-text-muted mt-1">{course.lecture_count} lessons</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-text-secondary">{course.student_count}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-16 bg-bg-card rounded-full h-2">
                          <div className="bg-green-500 h-2 rounded-full" style={{ width: '0%' }}></div>
                        </div>
                        <span className="text-sm text-text-secondary">0%</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span className="text-amber-primary font-medium">0.0 ⭐</span>
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-text-primary">
                      ${(parseFloat(course.price) * course.student_count).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Chart Placeholder */}
        <div className="card mt-8">
          <h2 className="heading-2 mb-6">Enrollment Trend</h2>
          <div className="h-64 bg-bg-card rounded-button flex items-center justify-center">
            <p className="text-text-muted">Chart visualization coming soon</p>
          </div>
        </div>
      </div>
    </Layout>
  )
}
