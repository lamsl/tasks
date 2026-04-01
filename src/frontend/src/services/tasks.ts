import { apiClient } from './api'
import type { TaskListItem, TaskStats, PaginatedList, TaskStatus } from '../types'

export interface GetTasksParams {
  page?: number
  pageSize?: number
  status?: TaskStatus
  search?: string
  businessUnitId?: string
}

export const tasksApi = {
  myTasks: (params: GetTasksParams = {}) =>
    apiClient.get<PaginatedList<TaskListItem>>('/tasks/my', { params }).then(r => r.data),

  businessUnitTasks: (businessUnitId: string, params: GetTasksParams = {}) =>
    apiClient.get<PaginatedList<TaskListItem>>(`/tasks/business-unit/${businessUnitId}`, { params }).then(r => r.data),

  allTasks: (params: GetTasksParams = {}) =>
    apiClient.get<PaginatedList<TaskListItem>>('/tasks/all', { params }).then(r => r.data),

  stats: (businessUnitId?: string) =>
    apiClient.get<TaskStats>('/tasks/stats', { params: businessUnitId ? { businessUnitId } : {} }).then(r => r.data),
}
