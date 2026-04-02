import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useFormTemplates } from '../../hooks/useFormTemplates'
import { useCreateRequestForm, useSubmitRequestForm } from '../../hooks/useRequestForms'
import { FormRenderer } from '../../components/FormRenderer/FormRenderer'

interface MetaValues {
  title: string
  description: string
  formTemplateId: string
  initialBusinessUnitId: string
}

export function NewRequestFormPage() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState<Record<string, unknown>>({})
  const [step, setStep] = useState<'meta' | 'fill'>('meta')
  const [createdId, setCreatedId] = useState<string | null>(null)
  const [selectedSchemaJson, setSelectedSchemaJson] = useState('[]')

  const { data: templates } = useFormTemplates({ activeOnly: true })
  const createMutation = useCreateRequestForm()
  const submitMutation = useSubmitRequestForm()

  const { register, handleSubmit, watch } = useForm<MetaValues>()
  const templateId = watch('formTemplateId')

  // Keep schema in sync with selected template
  const selectedTemplate = templates?.items.find(t => t.id === templateId)
  if (selectedTemplate && selectedTemplate.schemaJson !== selectedSchemaJson)
    setSelectedSchemaJson(selectedTemplate.schemaJson)

  const handleMeta = async (values: MetaValues) => {
    const result = await createMutation.mutateAsync({
      title: values.title,
      description: values.description,
      formTemplateId: values.formTemplateId,
      initialBusinessUnitId: values.initialBusinessUnitId,
      dataJson: '{}',
    })
    setCreatedId(result.id)
    setStep('fill')
  }

  const handleFill = async (data: Record<string, unknown>) => {
    setFormData(data)
    await submitMutation.mutateAsync({ id: createdId!, dataJson: JSON.stringify(data) })
    navigate(`/request-forms/${createdId}`)
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('/request-forms')} className="text-gray-400 hover:text-gray-600">←</button>
        <h1 className="text-2xl font-bold text-gray-900">New Request Form</h1>
      </div>

      {step === 'meta' && (
        <form onSubmit={handleSubmit(handleMeta)} className="card p-6 space-y-5">
          <div>
            <label className="form-label">Title *</label>
            <input {...register('title', { required: true })} className="form-input" placeholder="Describe this request" />
          </div>
          <div>
            <label className="form-label">Description</label>
            <textarea {...register('description')} className="form-input" rows={2} />
          </div>
          <div>
            <label className="form-label">Form template *</label>
            <select {...register('formTemplateId', { required: true })} className="form-input">
              <option value="">— Select a template —</option>
              {templates?.items.filter(t => t.isPublished).map(t => (
                <option key={t.id} value={t.id}>{t.name} v{t.version}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="form-label">Initial Business Unit ID *</label>
            <input
              {...register('initialBusinessUnitId', { required: true })}
              className="form-input"
              placeholder="BU GUID"
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" className="btn-primary" disabled={createMutation.isPending}>
              {createMutation.isPending ? 'Creating…' : 'Continue to form →'}
            </button>
          </div>
        </form>
      )}

      {step === 'fill' && (
        <div className="card p-6">
          <h2 className="font-semibold text-gray-800 mb-4">Fill in the form</h2>
          <FormRenderer
            schemaJson={selectedSchemaJson}
            dataJson={JSON.stringify(formData)}
            onSubmit={handleFill}
            submitLabel={submitMutation.isPending ? 'Submitting…' : 'Submit'}
          />
        </div>
      )}
    </div>
  )
}
