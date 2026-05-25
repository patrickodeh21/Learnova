import { Link } from 'react-router-dom'
import { Star } from 'lucide-react'
import ProgressBar from './ProgressBar'

export default function CourseCard({ course, showProgress, progressPercent, linkTo }) {
  return (
    <Link to={linkTo || `/course/${course.id}`} className="group cursor-pointer">
      <div className="card overflow-hidden hover:shadow-medium transition-all duration-300">
        {/* Thumbnail */}
        <div className="relative w-full aspect-video bg-bg-main rounded-card overflow-hidden mb-4">
          {course.thumbnail ? (
            <img
              src={course.thumbnail}
              alt={course.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-amber-primary/20 to-amber-dark/20 flex items-center justify-center">
              <span className="text-text-muted text-sm">No image</span>
            </div>
          )}
          {/* Category Badge */}
          {course.category && (
            <div className="absolute top-3 right-3 bg-amber-primary/20 text-amber-primary text-xs font-semibold px-2.5 py-1 rounded-sm">
              {course.category}
            </div>
          )}
        </div>

        {/* Content */}
        <div className="space-y-3">
          {/* Title */}
          <h3 className="heading-3 line-clamp-2 group-hover:text-amber-primary transition-colors duration-200">
            {course.title}
          </h3>

          {/* Instructor */}
          <p className="text-sm text-text-muted">
            By <span className="font-medium text-text-secondary">{course.instructor?.first_name || course.instructor?.username}</span>
          </p>

          {/* Progress */}
          {showProgress && (
            <div className="space-y-2">
              <ProgressBar percent={progressPercent} />
              <p className="text-xs text-text-muted text-right">{progressPercent}% complete</p>
            </div>
          )}

          {/* Stats */}
          <div className="flex items-center justify-between pt-2 border-t border-border-default">
            <div className="flex items-center gap-1">
              <Star size={16} className="text-amber-primary fill-amber-primary" />
              <span className="text-sm text-text-secondary">4.8</span>
            </div>
            <span className="text-sm text-text-muted">{course.lecture_count} lessons</span>
          </div>

          {/* Price */}
          {parseFloat(course.price) > 0 && (
            <p className="text-lg font-bold text-amber-primary">${parseFloat(course.price).toFixed(2)}</p>
          )}
        </div>
      </div>
    </Link>
  )
}
