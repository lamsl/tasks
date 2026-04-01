import type { TaskStats } from '../../types'

interface Props {
  stats: TaskStats
}

export function TaskStatsBar({ stats }: Props) {
  const items = [
    { label: 'Pending',     value: stats.totalPending,    color: 'bg-gray-100 text-gray-700' },
    { label: 'In Progress', value: stats.totalInProgress, color: 'bg-yellow-100 text-yellow-700' },
    { label: 'Forwarded',   value: stats.totalForwarded,  color: 'bg-purple-100 text-purple-700' },
    { label: 'Completed',   value: stats.totalCompleted,  color: 'bg-green-100 text-green-700' },
    { label: 'Rejected',    value: stats.totalRejected,   color: 'bg-red-100 text-red-700' },
  ]

  return (
    <div className="grid grid-cols-5 gap-3">
      {items.map(({ label, value, color }) => (
        <div key={label} className={`card p-4 ${color}`}>
          <div className="text-2xl font-bold">{value}</div>
          <div className="text-xs font-medium mt-0.5">{label}</div>
        </div>
      ))}
    </div>
  )
}
