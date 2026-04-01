import { format } from 'date-fns'
import { Link } from 'react-router-dom'
import type { TaskListItem } from '../../types'
import { taskStatusBadgeClass } from '../../utils/status'
import { EmptyState } from '../UI/EmptyState'

interface Props {
  tasks: TaskListItem[]
}

export function TaskListTable({ tasks }: Props) {
  if (tasks.length === 0) {
    return <EmptyState title="No tasks" description="No tasks match the current filter." />
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-sm">
        <thead>
          <tr className="border-b border-gray-200 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
            <th className="pb-3 pr-4">Task</th>
            <th className="pb-3 pr-4">Status</th>
            <th className="pb-3 pr-4">Form</th>
            <th className="pb-3 pr-4">Business Unit</th>
            <th className="pb-3 pr-4">Assigned to</th>
            <th className="pb-3 pr-4">Created</th>
            <th className="pb-3">Due</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {tasks.map(task => (
            <tr key={task.id} className="hover:bg-gray-50 transition-colors">
              <td className="py-3 pr-4 font-medium text-gray-900 max-w-[200px] truncate">
                {task.title}
              </td>
              <td className="py-3 pr-4">
                <span className={taskStatusBadgeClass(task.status)}>{task.statusLabel}</span>
              </td>
              <td className="py-3 pr-4">
                <Link
                  to={`/request-forms/${task.requestFormId}`}
                  className="text-brand-600 hover:underline"
                >
                  {task.requestFormTitle}
                </Link>
              </td>
              <td className="py-3 pr-4 text-gray-600">{task.businessUnitName}</td>
              <td className="py-3 pr-4 text-gray-600">{task.assignedToUserName ?? '—'}</td>
              <td className="py-3 pr-4 text-gray-500">
                {format(new Date(task.createdAt), 'dd MMM yyyy')}
              </td>
              <td className="py-3 text-gray-500">
                {task.dueDate ? format(new Date(task.dueDate), 'dd MMM yyyy') : '—'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
