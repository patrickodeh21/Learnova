import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import api from '../api/axios'
import CourseCard from '../components/CourseCard'
import { Search, Loader, AlertCircle } from 'lucide-react'

export default function CourseBrowse() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState(searchParams.get('q') || '')
  const [category, setCategory] = useState(searchParams.get('category') || '')

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        setLoading(true)
        const params = new URLSearchParams()
        if (search) params.append('search', search)
        if (category) params.append('category', category)

        const res = await api.get(`/courses/?${params}`)
        setCourses(res.data.results || res.data)
      } catch (err) {
        setError('Failed to load courses')
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    fetchCourses()
  }, [search, category])

  const handleSearch = (e) => {
    const value = e.target.value
    setSearch(value)
    setSearchParams({ q: value, category })
  }

  return (
      <div className="max-w-7xl mx-auto p-4 md:p-6">
        {/* Header */}
        <div className="mb-8 md:mb-12">
          <h1 className="heading-1 mb-2">Browse Courses</h1>
          <p className="text-text-secondary">Find and enroll in courses to start learning</p>
        </div>

        {/* Search Bar */}
        <div className="mb-8">
          <div className="relative">
            <Search size={20} className="absolute left-4 top-3.5 text-text-muted" />
            <input
              type="text"
              value={search}
              onChange={handleSearch}
              placeholder="Search courses..."
              className="input-base pl-12 w-full md:max-w-md"
            />
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-6 flex items-start gap-3 p-4 bg-error/10 border border-error rounded-card">
            <AlertCircle size={20} className="text-error flex-shrink-0 mt-0.5" />
            <p className="text-sm text-error">{error}</p>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <Loader className="animate-spin mx-auto mb-4 text-amber-primary" size={40} />
              <p className="text-text-muted">Loading courses...</p>
            </div>
          </div>
        )}

        {/* Courses Grid */}
        {!loading && courses.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {courses.map((course) => (
              <CourseCard key={course.id} course={course} showProgress={false} />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && courses.length === 0 && (
          <div className="text-center py-12">
            <p className="text-text-muted mb-4">No courses found. Try a different search.</p>
          </div>
        )}
      </div>
  )
}
