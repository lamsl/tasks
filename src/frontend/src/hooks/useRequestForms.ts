import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  requestFormsApi,
  type CreateRequestFormDto,
  type ForwardRequestFormDto,
  type GetRequestFormsParams,
} from '../services/requestForms'

export const REQUEST_FORMS_KEY = 'request-forms'

export function useRequestForms(params: GetRequestFormsParams = {}) {
  return useQuery({
    queryKey: [REQUEST_FORMS_KEY, params],
    queryFn: () => requestFormsApi.list(params),
  })
}

export function useRequestForm(id: string) {
  return useQuery({
    queryKey: [REQUEST_FORMS_KEY, id],
    queryFn: () => requestFormsApi.getById(id),
    enabled: !!id,
  })
}

export function useCreateRequestForm() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (dto: CreateRequestFormDto) => requestFormsApi.create(dto),
    onSuccess: () => qc.invalidateQueries({ queryKey: [REQUEST_FORMS_KEY] }),
  })
}

export function useSubmitRequestForm() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, dataJson }: { id: string; dataJson: string }) =>
      requestFormsApi.submit(id, dataJson),
    onSuccess: (_d, vars) => {
      qc.invalidateQueries({ queryKey: [REQUEST_FORMS_KEY] })
      qc.invalidateQueries({ queryKey: [REQUEST_FORMS_KEY, vars.id] })
    },
  })
}

export function useForwardRequestForm() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: ForwardRequestFormDto }) =>
      requestFormsApi.forward(id, dto),
    onSuccess: (_d, vars) => {
      qc.invalidateQueries({ queryKey: [REQUEST_FORMS_KEY] })
      qc.invalidateQueries({ queryKey: [REQUEST_FORMS_KEY, vars.id] })
      qc.invalidateQueries({ queryKey: ['tasks'] })
    },
  })
}

export function useCompleteRequestForm() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, note, reject }: { id: string; note?: string; reject?: boolean }) =>
      reject ? requestFormsApi.reject(id, note) : requestFormsApi.complete(id, note),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [REQUEST_FORMS_KEY] })
      qc.invalidateQueries({ queryKey: ['tasks'] })
    },
  })
}
