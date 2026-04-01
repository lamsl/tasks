import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { formTemplatesApi, type CreateFormTemplateDto, type UpdateFormTemplateDto } from '../services/formTemplates'

export const FORM_TEMPLATES_KEY = 'form-templates'

export function useFormTemplates(params = {}) {
  return useQuery({
    queryKey: [FORM_TEMPLATES_KEY, params],
    queryFn: () => formTemplatesApi.list(params),
  })
}

export function useFormTemplate(id: string) {
  return useQuery({
    queryKey: [FORM_TEMPLATES_KEY, id],
    queryFn: () => formTemplatesApi.getById(id),
    enabled: !!id,
  })
}

export function useCreateFormTemplate() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (dto: CreateFormTemplateDto) => formTemplatesApi.create(dto),
    onSuccess: () => qc.invalidateQueries({ queryKey: [FORM_TEMPLATES_KEY] }),
  })
}

export function useUpdateFormTemplate() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (dto: UpdateFormTemplateDto) => formTemplatesApi.update(dto),
    onSuccess: (_d, vars) => {
      qc.invalidateQueries({ queryKey: [FORM_TEMPLATES_KEY] })
      qc.invalidateQueries({ queryKey: [FORM_TEMPLATES_KEY, vars.id] })
    },
  })
}

export function usePublishFormTemplate() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => formTemplatesApi.publish(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: [FORM_TEMPLATES_KEY] }),
  })
}
