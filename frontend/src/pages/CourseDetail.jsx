import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import api from '../api/axios'
import { useToast } from '../context/ToastContext'
import VideoPlayer from '../components/VideoPlayer'
import ResourceItem from '../components/ResourceItem'
import { Loader, AlertCircle, Check, LogIn } from 'lucide-react'

export default function CourseDetail() {
  const { courseId } = useParams()
  const [course, setCourse] = useState(null)
  const [activeLecture, setActiveLecture] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [isEnrolling, setIsEnrolling] = useState(false)
  const { showSuccess, showError } = useToast()

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const res = await api.get(`/courses/${courseId}/`)
        setCourse(res.data)
        if (res.data.lectures?.length > 0) {
          setActiveLecture(0)
        }
      } catch (err) {
        setError('Failed to load course')
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    fetchCourse()
  }, [courseId])

  const handleEnroll = async () => {
    setIsEnrolling(true)
    try {
      await api.post('/courses/enroll/', { course_id: courseId })
      showSuccess(`Successfully enrolled in ${course.title}!`)
      setCourse({ ...course, is_enrolled: true })
    } catch (err) {
      const errorMsg = err.response?.data?.detail || 'Failed to enroll in course'
      showError(errorMsg)
    } finally {
      setIsEnrolling(false)
    }
  }

  const handleCompleteLeture = async () => {
    try {
      await api.post('/progress/update/', {
        lecture: currentLecture.id,
        completed: true,
      })
      showSuccess('Lecture marked as complete!')
    } catch (err) {
      console.error('Failed to update progress', err)
    }
  }

  if (loading) {
    return (
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <Loader className="animate-spin mx-auto mb-4 text-amber-primary" size={40} />
            <p className="text-text-muted">Loading course...</p>
          </div>
        </div>
    )
  }

  if (error || !course) {
    return (
        <div className="max-w-7xl mx-auto p-4 md:p-6">
          <div className="flex items-start gap-3 p-4 bg-error/10 border border-error rounded-card">
            <AlertCircle size={20} className="text-error flex-shrink-0 mt-0.5" />
            <p className="text-sm text-error">{error || 'Course not found'}</p>
          </div>
        </div>
    )
  }

  const currentLecture = course.lectures?.[activeLecture]

  return (
      <div className="max-w-7xl mx-auto p-4 md:p-6">
        {/* Desktop Layout */}
        <div className="hidden md:grid grid-cols-3 gap-6">
          {/* Main Content (2/3) */}
          <div className="col-span-2 space-y-6">
            {/* Video Player */}
            {currentLecture && (
              <div>
                <VideoPlayer
                  src={currentLecture.video_url || currentLecture.video_file}
                  onEnded={handleCompleteLeture}
                />
              </div>
            )}

            {/* Course Info */}
            <div className="card">
              <h1 className="heading-2 mb-4">{course.title}</h1>
              <p className="text-text-secondary mb-4">{course.description}</p>
              <div className="flex items-center gap-4 text-sm text-text-muted mb-6">
                <span>By {course.instructor?.first_name || course.instructor?.username}</span>
                <span>•</span>
                <span>{course.student_count} students</span>
                <span>•</span>
                <span>{course.lecture_count} lessons</span>
              </div>
              {!course.is_enrolled && (
                <button
                  onClick={handleEnroll}
                  disabled={isEnrolling}
                  className="btn-primary inline-flex items-center justify-center"
                >
                  {isEnrolling ? (
                    <>
                      <div className="animate-spin mr-2">
                        <LogIn size={16} />
                      </div>
                      Enrolling...
                    </>
                  ) : (
                    <>
                      <LogIn size={16} />
                      Enroll Now
                    </>
                  )}
                </button>
              )}
            </div>

            {/* Lecture Details */}
            {currentLecture && (
              <div className="card">
                <h3 className="heading-3 mb-4">{currentLecture.title}</h3>
                <p className="text-text-secondary mb-4">
                  Duration: {Math.floor(currentLecture.duration_seconds / 60)} minutes
                </p>

                {currentLecture.resources?.length > 0 && (
                  <div>
                    <h4 className="label-muted mb-3">Resources</h4>
                    <div className="space-y-2">
                      {currentLecture.resources.map((resource) => (
                        <ResourceItem key={resource.id} resource={resource} />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Course Content Sidebar (1/3) */}
          <div className="card-elevated p-0 overflow-hidden flex flex-col h-fit max-h-screen sticky top-6">
            <div className="p-5 border-b border-border-default">
              <h3 className="heading-3">Course Content</h3>
              <p className="text-xs text-text-muted mt-1">{course.lectures?.length} lectures</p>
            </div>

            <div className="flex-1 overflow-y-auto">
              {course.lectures?.map((lecture, index) => (
                <button
                  key={lecture.id}
                  onClick={() => setActiveLecture(index)}
                  className={`w-full text-left px-5 py-4 border-b border-border-default transition-colors duration-200 hover:bg-bg-card ${
                    activeLecture === index ? 'bg-amber-primary/10 border-l-2 border-l-amber-primary' : ''
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`mt-0.5 flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                        true ? 'border-amber-primary bg-amber-primary/10' : 'border-border-default'
                      }`}
                    >
                      <Check size={12} className="text-amber-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-text-primary line-clamp-2">{lecture.title}</p>
                      <p className="text-xs text-text-muted mt-1">
                        {Math.floor(lecture.duration_seconds / 60)} min
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Mobile Layout */}
        <div className="md:hidden space-y-6">
          {currentLecture && (
            <VideoPlayer src={currentLecture.video_url || currentLecture.video_file} />
          )}

          <div className="card">
            <h1 className="heading-2 mb-2">{course.title}</h1>
            <p className="text-text-muted text-sm mb-4">
              By {course.instructor?.first_name || course.instructor?.username}
            </p>
            <p className="text-text-secondary mb-4">{course.description}</p>
          </div>

          {/* Course Content for Mobile */}
          <div className="card">
            <h3 className="heading-3 mb-4">Course Content</h3>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {course.lectures?.map((lecture, index) => (
                <button
                  key={lecture.id}
                  onClick={() => setActiveLecture(index)}
                  className={`w-full text-left p-3 rounded-button transition-colors duration-200 ${
                    activeLecture === index
                      ? 'bg-amber-primary/20 border border-amber-primary'
                      : 'bg-bg-card-hover border border-border-default hover:border-amber-primary'
                  }`}
                >
                  <p className="text-sm font-medium text-text-primary">{lecture.title}</p>
                  <p className="text-xs text-text-muted mt-1">{Math.floor(lecture.duration_seconds / 60)} min</p>
                </button>
              ))}
            </div>
          </div>

          {currentLecture?.resources?.length > 0 && (
            <div className="card">
              <h4 className="label-muted mb-3">Resources</h4>
              <div className="space-y-2">
                {currentLecture.resources.map((resource) => (
                  <ResourceItem key={resource.id} resource={resource} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
  )
}
