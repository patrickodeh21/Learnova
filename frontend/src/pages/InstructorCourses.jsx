import { useEffect, useState } from 'react'
import api from '../api/axios'
import { useToast } from '../context/ToastContext'
import Layout from '../components/Layout'
import { Loader, AlertCircle, Plus, Trash2, Edit2 } from 'lucide-react'

export default function InstructorCourses() {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const { showSuccess, showError } = useToast()
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    price: 0,
    status: 'draft',
  })

  useEffect(() => {
    fetchCourses()
  }, [])

  const fetchCourses = async () => {
    try {
      setLoading(true)
      const res = await api.get('/courses/')
      setCourses(res.data.results || res.data)
    } catch (err) {
      setError('Failed to load courses')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      if (editingId) {
        await api.put(`/courses/${editingId}/`, formData)
        showSuccess('Course updated successfully!')
      } else {
        await api.post('/courses/', formData)
        showSuccess('Course created successfully!')
      }
      setFormData({ title: '', description: '', category: '', price: 0, status: 'draft' })
      setEditingId(null)
      setShowForm(false)
      fetchCourses()
    } catch (err) {
      showError(err.response?.data?.detail || 'Failed to save course')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleEdit = (course) => {
    setFormData({
      title: course.title,
      description: course.description,
      category: course.category,
      price: course.price,
      status: course.status,
    })
    setEditingId(course.id)
    setShowForm(true)
  }

  const handleDelete = async (courseId) => {
    if (!window.confirm('Are you sure you want to delete this course?')) return

    try {
      await api.delete(`/courses/${courseId}/`)
      showSuccess('Course deleted successfully!')
      fetchCourses()
    } catch (err) {
      showError('Failed to delete course')
    }
  }

  return (
    <Layout>
      <div className="max-w-7xl mx-auto p-4 md:p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="heading-1 mb-2">My Courses</h1>
            <p className="text-text-secondary">Create and manage your courses</p>
          </div>
          <button
            onClick={() => {
              setFormData({ title: '', description: '', category: '', price: 0, status: 'draft' })
              setEditingId(null)
              setShowForm(!showForm)
            }}
            className="btn-primary inline-flex items-center"
          >
            <Plus size={18} />
            New Course
          </button>
        </div>

        {/* Form */}
        {showForm && (
          <div className="card mb-8">
            <h2 className="heading-2 mb-6">{editingId ? 'Edit Course' : 'Create New Course'}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="label mb-2">Course Title</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Enter course title"
                    className="input-base"
                    required
                  />
                </div>
                <div>
                  <label className="label mb-2">Category</label>
                  <input
                    type="text"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    placeholder="e.g., JavaScript, UI Design"
                    className="input-base"
                  />
                </div>
              </div>

              <div>
                <label className="label mb-2">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe your course..."
                  rows="4"
                  className="input-base"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="label mb-2">Price ($)</label>
                  <input
                    type="number"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) })}
                    placeholder="0"
                    className="input-base"
                    step="0.01"
                    min="0"
                  />
                </div>
                <div>
                  <label className="label mb-2">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="input-base"
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-3">
                <button type="submit" disabled={isSubmitting} className="btn-primary">
                  {isSubmitting ? 'Saving...' : editingId ? 'Update Course' : 'Create Course'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false)
                    setEditingId(null)
                  }}
                  className="btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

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
              <p className="text-text-muted">Loading courses...</p>
            </div>
          </div>
        )}

        {/* Courses Table */}
        {!loading && courses.length > 0 && (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-bg-card border-b border-border-default">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-text-primary">Title</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-text-primary">Category</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-text-primary">Price</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-text-primary">Students</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-text-primary">Status</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-text-primary">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-default">
                  {courses.map((course) => (
                    <tr key={course.id} className="hover:bg-bg-card/50 transition-colors">
                      <td className="px-6 py-4 text-sm text-text-primary font-medium">{course.title}</td>
                      <td className="px-6 py-4 text-sm text-text-secondary">{course.category || '-'}</td>
                      <td className="px-6 py-4 text-sm text-text-secondary">${parseFloat(course.price).toFixed(2)}</td>
                      <td className="px-6 py-4 text-sm text-text-secondary">{course.student_count}</td>
                      <td className="px-6 py-4 text-sm">
                        <span
                          className={`px-2.5 py-1 rounded-sm text-xs font-semibold ${
                            course.status === 'published'
                              ? 'bg-status-success/10 text-status-success'
                              : 'bg-status-warning/10 text-status-warning'
                          }`}
                        >
                          {course.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleEdit(course)}
                            className="p-2 hover:bg-bg-card rounded-button transition-colors text-text-muted hover:text-text-primary"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button
                            onClick={() => handleDelete(course.id)}
                            className="p-2 hover:bg-red-500/10 rounded-button transition-colors text-text-muted hover:text-red-400"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!loading && courses.length === 0 && (
          <div className="text-center py-12">
            <p className="text-text-muted mb-6">No courses yet. Create your first course!</p>
            <button
              onClick={() => setShowForm(!showForm)}
              className="btn-primary inline-flex items-center"
            >
              <Plus size={18} />
              Create Course
            </button>
          </div>
        )}
      </div>
    </Layout>
  )
}
