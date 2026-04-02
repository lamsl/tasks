import { useState } from 'react'
import { useAllTasks, useTaskStats } from '../../hooks/useTasks'
import { TaskListTable } from '../../components/TaskList/TaskListTable'
import { TaskStatsBar } from '../../components/TaskList/TaskStatsBar'
import { Pagination } from '../../components/UI/Pagination'
import { LoadingSpinner } from '../../components/UI/LoadingSpinner'
import type { TaskStatus } from '../../types'

export function AllTasksPage() {
  const [page, setPage] = useState(1)
  const [status, setStatus] = useState<TaskStatus | undefined>()
  const [search, setSearch] = useState('')

  const { data, isLoading } = useAllTasks({ page, pageSize: 25, status, search: search || undefined })
  const { data: stats } = useTaskStats()

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">All Tasks</h1>

      {stats && <TaskStatsBar stats={stats} />}

      <div className="flex gap-3">
        <input
          className="form-input w-64"
          placeholder="Search tasks…"
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(1) }}
        />
        <select
          className="form-input w-40"
          value={status ?? ''}
          onChange={e => { setStatus((e.target.value || undefined) as TaskStatus | undefined); setPage(1) }}
        >
          <option value="">All statuses</option>
          <option value="Pending">Pending</option>
          <option value="InProgress">In Progress</option>
          <option value="Forwarded">Forwarded</option>
          <option value="Completed">Completed</option>
          <option value="Rejected">Rejected</option>
        </select>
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
