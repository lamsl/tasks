import { apiClient } from './api'
import type { FormTemplate, PaginatedList } from '../types'

export interface GetFormTemplatesParams {
  page?: number
  pageSize?: number
  search?: string
  activeOnly?: boolean
}

export interface CreateFormTemplateDto {
  name: string
  description?: string
  schemaJson: string
  defaultRoutingJson?: string
}

export interface UpdateFormTemplateDto {
  id: string
  name: string
  description?: string
  schemaJson: string
  defaultRoutingJson?: string
  isActive: boolean
}

export const formTemplatesApi = {
  list: (params: GetFormTemplatesParams = {}) =>
    apiClient.get<PaginatedList<FormTemplate>>('/form-templates', { params }).then(r => r.data),

  getById: (id: string) =>
    apiClient.get<FormTemplate>(`/form-templates/${id}`).then(r => r.data),

  create: (dto: CreateFormTemplateDto) =>
    apiClient.post<{ id: string }>('/form-templates', dto).then(r => r.data),

  update: (dto: UpdateFormTemplateDto) =>
    apiClient.put(`/form-templates/${dto.id}`, dto),

  publish: (id: string) =>
    apiClient.post(`/form-templates/${id}/publish`),
}
