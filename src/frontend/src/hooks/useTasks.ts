import { useQuery } from '@tanstack/react-query'
import { tasksApi, type GetTasksParams } from '../services/tasks'

export const TASKS_KEY = 'tasks'

export function useMyTasks(params: GetTasksParams = {}) {
  return useQuery({
    queryKey: [TASKS_KEY, 'my', params],
    queryFn: () => tasksApi.myTasks(params),
  })
}

export function useBusinessUnitTasks(businessUnitId: string, params: GetTasksParams = {}) {
  return useQuery({
    queryKey: [TASKS_KEY, 'bu', businessUnitId, params],
    queryFn: () => tasksApi.businessUnitTasks(businessUnitId, params),
    enabled: !!businessUnitId,
  })
}

export function useAllTasks(params: GetTasksParams = {}) {
  return useQuery({
    queryKey: [TASKS_KEY, 'all', params],
    queryFn: () => tasksApi.allTasks(params),
  })
}

export function useTaskStats(businessUnitId?: string) {
  return useQuery({
    queryKey: [TASKS_KEY, 'stats', businessUnitId],
    queryFn: () => tasksApi.stats(businessUnitId),
  })
}
