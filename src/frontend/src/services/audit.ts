import { apiClient } from './api'
import type { AuditLog, PaginatedList } from '../types'

export interface GetAuditLogsParams {
  page?: number
  pageSize?: number
  entityType?: string
  entityId?: string
  userId?: string
  from?: string
  to?: string
}

export const auditApi = {
  list: (params: GetAuditLogsParams = {}) =>
    apiClient.get<PaginatedList<AuditLog>>('/audit', { params }).then(r => r.data),
}
