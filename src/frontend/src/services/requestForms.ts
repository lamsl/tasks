import { apiClient } from './api'
import type { RequestFormDetail, RequestFormSummary, PaginatedList, FormStatus } from '../types'

export interface GetRequestFormsParams {
  page?: number
  pageSize?: number
  search?: string
  status?: FormStatus
  businessUnitId?: string
}

export interface CreateRequestFormDto {
  title: string
  description?: string
  formTemplateId: string
  initialBusinessUnitId: string
  dataJson: string
}

export interface ForwardRequestFormDto {
  toBusinessUnitId: string
  note?: string
  assignedToUserId?: string
  assignedToUserName?: string
}

export const requestFormsApi = {
  list: (params: GetRequestFormsParams = {}) =>
    apiClient.get<PaginatedList<RequestFormSummary>>('/request-forms', { params }).then(r => r.data),

  getById: (id: string) =>
    apiClient.get<RequestFormDetail>(`/request-forms/${id}`).then(r => r.data),

  create: (dto: CreateRequestFormDto) =>
    apiClient.post<{ id: string }>('/request-forms', dto).then(r => r.data),

  updateData: (id: string, dataJson: string) =>
    apiClient.put(`/request-forms/${id}/data`, { dataJson }),

  submit: (id: string, dataJson: string) =>
    apiClient.post(`/request-forms/${id}/submit`, { dataJson }),

  forward: (id: string, dto: ForwardRequestFormDto) =>
    apiClient.post(`/request-forms/${id}/forward`, dto),

  complete: (id: string, note?: string) =>
    apiClient.post(`/request-forms/${id}/complete`, { note }),

  reject: (id: string, note?: string) =>
    apiClient.post(`/request-forms/${id}/reject`, { note }),
}
