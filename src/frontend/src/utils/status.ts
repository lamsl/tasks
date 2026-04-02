import type { FormStatus, TaskStatus } from '../types'

export function formStatusBadgeClass(status: FormStatus): string {
  const map: Record<FormStatus, string> = {
    Draft:      'badge bg-gray-100 text-gray-700',
    Submitted:  'badge bg-blue-100 text-blue-700',
    InProgress: 'badge bg-yellow-100 text-yellow-800',
    Forwarded:  'badge bg-purple-100 text-purple-700',
    Completed:  'badge bg-green-100 text-green-700',
    Rejected:   'badge bg-red-100 text-red-700',
  }
  return map[status] ?? 'badge bg-gray-100 text-gray-600'
}

export function taskStatusBadgeClass(status: TaskStatus): string {
  const map: Record<TaskStatus, string> = {
    Pending:    'badge bg-gray-100 text-gray-700',
    InProgress: 'badge bg-yellow-100 text-yellow-800',
    Forwarded:  'badge bg-purple-100 text-purple-700',
    Completed:  'badge bg-green-100 text-green-700',
    Rejected:   'badge bg-red-100 text-red-700',
  }
  return map[status] ?? 'badge bg-gray-100 text-gray-600'
}
