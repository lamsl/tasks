import { useState } from 'react'
import { useMyTasks } from '../../hooks/useTasks'
import { TaskListTable } from '../../components/TaskList/TaskListTable'
import { Pagination } from '../../components/UI/Pagination'
import { LoadingSpinner } from '../../components/UI/LoadingSpinner'
import type { TaskStatus } from '../../types'

export function MyTasksPage() {
  const [page, setPage] = useState(1)
  const [status, setStatus] = useState<TaskStatus | undefined>()

  const { data, isLoading } = useMyTasks({ page, pageSize: 20, status })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">My Tasks</h1>
        <StatusFilter value={status} onChange={s => { setStatus(s); setPage(1) }} />
      </div>

      <div className="card p-6">
        {isLoading ? (
          <LoadingSpinner className="py-8" />
        ) : (
          <>
            <TaskListTable tasks={data?.items ?? []} />
            {data && (
              <Pagination
                page={data.pageNumber}
                totalPages={data.totalPages}
                totalCount={data.totalCount}
                onPageChange={setPage}
              />
            )}
          </>
        )}
      </div>
    </div>
  )
}

function StatusFilter({ value, onChange }: { value?: TaskStatus; onChange: (v?: TaskStatus) => void }) {
  const options: { label: string; value?: TaskStatus }[] = [
    { label: 'All', value: undefined },
    { label: 'Pending', value: 'Pending' },
    { label: 'In Progress', value: 'InProgress' },
    { label: 'Completed', value: 'Completed' },
  ]
  return (
    <div className="flex gap-1">
      {options.map(o => (
        <button
          key={o.label}
          onClick={() => onChange(o.value)}
          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
            value === o.value
              ? 'bg-brand-600 text-white'
              : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}
