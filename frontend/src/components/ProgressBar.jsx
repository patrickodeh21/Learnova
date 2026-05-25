export default function ProgressBar({ percent, color = 'amber' }) {
  const colorMap = {
    amber: 'bg-amber-primary',
    success: 'bg-success',
    warning: 'bg-warning',
  }

  return (
    <div className="w-full">
      <div className="w-full bg-border-default rounded-full h-2 overflow-hidden">
        <div
          className={`${colorMap[color] || colorMap.amber} h-full rounded-full transition-all duration-500 ease-out`}
          style={{ width: `${Math.min(100, Math.max(0, percent))}%` }}
        ></div>
      </div>
    </div>
  )
}
