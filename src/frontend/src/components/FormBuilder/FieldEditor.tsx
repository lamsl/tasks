import { useForm } from 'react-hook-form'
import type { FieldDefinition, FieldType } from '../../types'

const FIELD_TYPES: { value: FieldType; label: string }[] = [
  { value: 'Text',        label: 'Text' },
  { value: 'TextArea',    label: 'Text Area' },
  { value: 'Number',      label: 'Number' },
  { value: 'Decimal',     label: 'Decimal' },
  { value: 'Date',        label: 'Date' },
  { value: 'DateTime',    label: 'Date & Time' },
  { value: 'Boolean',     label: 'Checkbox' },
  { value: 'Dropdown',    label: 'Dropdown' },
  { value: 'MultiSelect', label: 'Multi-Select' },
  { value: 'Email',       label: 'Email' },
  { value: 'Phone',       label: 'Phone' },
  { value: 'Url',         label: 'URL' },
]

interface Props {
  field: FieldDefinition
  onSave: (field: FieldDefinition) => void
  onCancel: () => void
}

export function FieldEditor({ field, onSave, onCancel }: Props) {
  const { register, watch, handleSubmit } = useForm<FieldDefinition>({ defaultValues: field })
  const type = watch('type')
  const hasOptions = type === 'Dropdown' || type === 'MultiSelect'

  return (
    <form onSubmit={handleSubmit(onSave)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="form-label">Key *</label>
          <input {...register('key', { required: true })} className="form-input" placeholder="field_key" />
        </div>
        <div>
          <label className="form-label">Label *</label>
          <input {...register('label', { required: true })} className="form-input" placeholder="Display label" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="form-label">Type *</label>
          <select {...register('type')} className="form-input">
            {FIELD_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </div>
        <div>
          <label className="form-label">Order</label>
          <input type="number" {...register('order', { valueAsNumber: true })} className="form-input" />
        </div>
      </div>

      <div className="flex gap-4">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" {...register('required')} className="rounded border-gray-300" />
          Required
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" {...register('readOnly')} className="rounded border-gray-300" />
          Read-only
        </label>
      </div>

      <div>
        <label className="form-label">Placeholder</label>
        <input {...register('placeholder')} className="form-input" />
      </div>

      <div>
        <label className="form-label">Help text</label>
        <input {...register('helpText')} className="form-input" />
      </div>

      {hasOptions && (
        <div>
          <label className="form-label">Options (one per line: value|Label)</label>
          <textarea
            {...register('options', {
              setValueAs: (v) => {
                if (Array.isArray(v)) return v
                return String(v ?? '').split('\n')
                  .filter(Boolean)
                  .map(line => {
                    const [value, label] = line.split('|')
                    return { value: value?.trim() ?? '', label: label?.trim() ?? value?.trim() ?? '' }
                  })
              }
            })}
            rows={4}
            className="form-input font-mono text-xs"
            placeholder={'active|Active\ninactive|Inactive'}
          />
        </div>
      )}

      <div>
        <label className="form-label">Show when (fieldKey:value)</label>
        <input {...register('showWhen')} className="form-input" placeholder="status:active" />
      </div>

      <div className="flex gap-3 pt-2">
        <button type="submit" className="btn-primary">Save field</button>
        <button type="button" onClick={onCancel} className="btn-secondary">Cancel</button>
      </div>
    </form>
  )
}
