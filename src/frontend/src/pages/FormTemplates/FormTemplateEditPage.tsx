import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useFormTemplate, useCreateFormTemplate, useUpdateFormTemplate } from '../../hooks/useFormTemplates'
import { FormBuilder } from '../../components/FormBuilder/FormBuilder'
import { LoadingSpinner } from '../../components/UI/LoadingSpinner'

interface FormValues {
  name: string
  description: string
  isActive: boolean
}

export function FormTemplateEditPage() {
  const { id } = useParams<{ id: string }>()
  const isNew = !id || id === 'new'
  const navigate = useNavigate()

  const { data: template, isLoading } = useFormTemplate(isNew ? '' : id!)
  const createMutation = useCreateFormTemplate()
  const updateMutation = useUpdateFormTemplate()

  const [schemaJson, setSchemaJson] = useState('[]')

  const { register, handleSubmit, reset } = useForm<FormValues>({
    defaultValues: { name: '', description: '', isActive: true },
  })

  useEffect(() => {
    if (template) {
      reset({ name: template.name, description: template.description ?? '', isActive: template.isActive })
      setSchemaJson(template.schemaJson)
    }
  }, [template, reset])

  const onSubmit = async (values: FormValues) => {
    if (isNew) {
      const result = await createMutation.mutateAsync({
        name: values.name,
        description: values.description,
        schemaJson,
      })
      navigate(`/form-templates/${result.id}/edit`)
    } else {
      await updateMutation.mutateAsync({
        id: id!,
        name: values.name,
        description: values.description,
        schemaJson,
        isActive: values.isActive,
      })
      navigate('/form-templates')
    }
  }

  if (!isNew && isLoading) return <LoadingSpinner className="py-20" />

  const isBusy = createMutation.isPending || updateMutation.isPending

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/form-templates')} className="text-gray-400 hover:text-gray-600">←</button>
        <h1 className="text-2xl font-bold text-gray-900">
          {isNew ? 'New Form Template' : 'Edit Form Template'}
        </h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="card p-6 space-y-4">
          <h2 className="font-semibold text-gray-800">Template details</h2>

          <div>
            <label className="form-label">Name *</label>
            <input {...register('name', { required: true })} className="form-input" placeholder="e.g. Purchase Request" />
          </div>

          <div>
            <label className="form-label">Description</label>
            <textarea {...register('description')} className="form-input" rows={2} />
          </div>

          {!isNew && (
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" {...register('isActive')} className="rounded border-gray-300" />
              Active
            </label>
          )}
        </div>

        <div className="card p-6 space-y-4">
          <h2 className="font-semibold text-gray-800">Form fields</h2>
          <FormBuilder schemaJson={schemaJson} onChange={setSchemaJson} />
        </div>

        <div className="flex gap-3">
          <button type="submit" className="btn-primary" disabled={isBusy}>
            {isBusy ? 'Saving…' : isNew ? 'Create template' : 'Save changes'}
          </button>
          <button type="button" onClick={() => navigate('/form-templates')} className="btn-secondary">
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}
