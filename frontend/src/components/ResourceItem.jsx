import { Download, FileText, Archive } from 'lucide-react'

export default function ResourceItem({ resource }) {
  const getFileIcon = (fileType) => {
    switch (fileType?.toLowerCase()) {
      case 'pdf':
        return <FileText size={20} className="text-red-400" />
      case 'zip':
      case 'rar':
        return <Archive size={20} className="text-amber-primary" />
      default:
        return <FileText size={20} className="text-text-muted" />
    }
  }

  const getFileSize = (bytes) => {
    if (!bytes) return 'N/A'
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
  }

  return (
    <div className="flex items-center justify-between p-3 bg-bg-card rounded-button border border-border-default hover:bg-bg-card-hover transition-colors duration-200">
      <div className="flex items-center gap-3 flex-1 min-w-0">
        {getFileIcon(resource.file_type)}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-text-primary truncate">{resource.title}</p>
          <p className="text-xs text-text-muted">{resource.file_type?.toUpperCase() || 'File'}</p>
        </div>
      </div>

      <a
        href={resource.file}
        download
        className="flex items-center gap-2 px-3 py-2 bg-amber-primary hover:bg-amber-hover text-bg-main rounded-button text-sm font-medium transition-colors duration-200 flex-shrink-0"
      >
        <Download size={16} />
        <span className="hidden sm:inline">Download</span>
      </a>
    </div>
  )
}
