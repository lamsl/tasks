import { Link } from 'react-router-dom'
import { useTaskStats } from '../../hooks/useTasks'
import { useRequestForms } from '../../hooks/useRequestForms'
import { TaskStatsBar } from '../../components/TaskList/TaskStatsBar'
import { LoadingSpinner } from '../../components/UI/LoadingSpinner'
import { formStatusBadgeClass } from '../../utils/status'
import { format } from 'date-fns'

export function DashboardPage() {
  const { data: stats, isLoading: statsLoading } = useTaskStats()
  const { data: recentForms, isLoading: formsLoading } = useRequestForms({ pageSize: 5 })

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">Overview of tasks and request forms.</p>
      </div>

      {statsLoading ? <LoadingSpinner /> : stats && <TaskStatsBar stats={stats} />}

      <div className="grid grid-cols-3 gap-4">
        <Link to="/tasks/my" className="card p-5 hover:border-brand-300 transition-colors group">
          <div className="text-3xl mb-2">👤</div>
          <div className="font-semibold text-gray-900 group-hover:text-brand-600">My Tasks</div>
          <div className="text-sm text-gray-500 mt-1">Tasks assigned to you personally</div>
        </Link>
        <Link to="/tasks/bu" className="card p-5 hover:border-brand-300 transition-colors group">
          <div className="text-3xl mb-2">🏢</div>
          <div className="font-semibold text-gray-900 group-hover:text-brand-600">Business Unit Tasks</div>
          <div className="text-sm text-gray-500 mt-1">Tasks in your business unit</div>
        </Link>
        <Link to="/tasks/all" className="card p-5 hover:border-brand-300 transition-colors group">
          <div className="text-3xl mb-2">🌐</div>
          <div className="font-semibold text-gray-900 group-hover:text-brand-600">All Tasks</div>
          <div className="text-sm text-gray-500 mt-1">Organisation-wide task overview</div>
        </Link>
      </div>

      <div className="card">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
          <h2 className="font-semibold text-gray-900">Recent Request Forms</h2>
          <Link to="/request-forms" className="text-sm text-brand-600 hover:underline">View all →</Link>
        </div>
        <div className="divide-y divide-gray-100">
          {formsLoading && <LoadingSpinner className="py-8" />}
          {recentForms?.items.map(form => (
            <div key={form.id} className="px-6 py-4 flex items-center gap-4">
              <div className="flex-1 min-w-0">
                <Link to={`/request-forms/${form.id}`} className="font-medium text-gray-900 hover:text-brand-600">
                  {form.title}
                </Link>
                <div className="text-xs text-gray-500 mt-0.5">
                  {form.currentBusinessUnitName} · {format(new Date(form.createdAt), 'dd MMM yyyy')}
                </div>
              </div>
              <span className={formStatusBadgeClass(form.status)}>{form.statusLabel}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
