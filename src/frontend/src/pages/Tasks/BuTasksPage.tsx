import { useState } from 'react'
import { useBusinessUnitTasks } from '../../hooks/useTasks'
import { TaskListTable } from '../../components/TaskList/TaskListTable'
import { Pagination } from '../../components/UI/Pagination'
import { LoadingSpinner } from '../../components/UI/LoadingSpinner'

// In production this businessUnitId comes from the auth context / user store
const CURRENT_BU_ID = import.meta.env.VITE_DEFAULT_BU_ID ?? ''

export function BuTasksPage() {
  const [page, setPage] = useState(1)

  // Replace CURRENT_BU_ID with real BU selection or derive from user context
  const { data, isLoading } = useBusinessUnitTasks(CURRENT_BU_ID, { page, pageSize: 25 })

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Business Unit Tasks</h1>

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
