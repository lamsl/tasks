import { useForm, Controller } from 'react-hook-form'
import type { FieldDefinition } from '../../types'

interface Props {
  schemaJson: string
  dataJson?: string
  readOnly?: boolean
  onSubmit?: (data: Record<string, unknown>) => void
  submitLabel?: string
}

function parseSchema(json: string): FieldDefinition[] {
  try { return JSON.parse(json) } catch { return [] }
}

function parseData(json: string): Record<string, unknown> {
  try { return JSON.parse(json) } catch { return {} }
}

function isVisible(field: FieldDefinition, values: Record<string, unknown>): boolean {
  if (!field.showWhen) return true
  const [key, expectedValue] = field.showWhen.split(':')
  return String(values[key] ?? '') === expectedValue
}

export function FormRenderer({ schemaJson, dataJson = '{}', readOnly = false, onSubmit, submitLabel = 'Submit' }: Props) {
  const fields = parseSchema(schemaJson).sort((a, b) => a.order - b.order)
  const defaultValues = parseData(dataJson)

  const { register, control, handleSubmit, watch, formState: { errors } } = useForm({ defaultValues })
  const values = watch()

  const handleFormSubmit = (data: Record<string, unknown>) => onSubmit?.(data)

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-5">
      {fields.filter(f => isVisible(f, values)).map(field => (
        <FieldControl
          key={field.key}
          field={field}
          register={register}
          control={control}
          errors={errors}
          disabled={readOnly || field.readOnly}
        />
      ))}

      {!readOnly && onSubmit && (
        <div className="pt-4 border-t border-gray-100">
          <button type="submit" className="btn-primary">{submitLabel}</button>
        </div>
      )}
    </form>
  )
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function FieldControl({ field, register, control, errors, disabled }: any) {
  const error = errors[field.key]?.message as string | undefined
  const baseProps = {
    id: field.key,
    disabled,
    placeholder: field.placeholder,
  }

  const renderInput = () => {
    switch (field.type) {
      case 'TextArea':
        return <textarea {...register(field.key, rules(field))} {...baseProps} rows={4} className="form-input" />

      case 'Boolean':
        return (
          <div className="flex items-center gap-2">
            <input type="checkbox" {...register(field.key)} id={field.key} disabled={disabled}
              className="h-4 w-4 rounded border-gray-300 text-brand-600" />
          </div>
        )

      case 'Dropdown':
        return (
          <select {...register(field.key, rules(field))} {...baseProps} className="form-input">
            <option value="">— Select —</option>
            {field.options?.map((o: { value: string; label: string }) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        )

      case 'MultiSelect':
        return (
          <Controller
            name={field.key}
            control={control}
            render={({ field: f }) => (
              <select multiple {...f} disabled={disabled} className="form-input h-32">
                {field.options?.map((o: { value: string; label: string }) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            )}
          />
        )

      case 'Date':
        return <input type="date" {...register(field.key, rules(field))} {...baseProps} className="form-input" />

      case 'DateTime':
        return <input type="datetime-local" {...register(field.key, rules(field))} {...baseProps} className="form-input" />

      case 'Number':
        return <input type="number" step="1" {...register(field.key, { ...rules(field), valueAsNumber: true })} {...baseProps} className="form-input" />

      case 'Decimal':
        return <input type="number" step="any" {...register(field.key, { ...rules(field), valueAsNumber: true })} {...baseProps} className="form-input" />

      case 'Email':
        return <input type="email" {...register(field.key, { ...rules(field), pattern: { value: /\S+@\S+\.\S+/, message: 'Invalid email' } })} {...baseProps} className="form-input" />

      case 'Phone':
        return <input type="tel" {...register(field.key, rules(field))} {...baseProps} className="form-input" />

      case 'Url':
        return <input type="url" {...register(field.key, rules(field))} {...baseProps} className="form-input" />

      default:
        return <input type="text" {...register(field.key, rules(field))} {...baseProps} className="form-input" />
    }
  }

  return (
    <div>
      <label htmlFor={field.key} className="form-label">
        {field.label}
        {field.required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {renderInput()}
      {field.helpText && <p className="text-xs text-gray-500 mt-1">{field.helpText}</p>}
      {error && <p className="form-error">{error}</p>}
    </div>
  )
}

function rules(field: FieldDefinition) {
  return {
    required: field.required ? `${field.label} is required.` : false,
    minLength: field.minLength ? { value: field.minLength, message: `Minimum ${field.minLength} characters.` } : undefined,
    maxLength: field.maxLength ? { value: field.maxLength, message: `Maximum ${field.maxLength} characters.` } : undefined,
    min: field.minValue !== undefined ? { value: field.minValue, message: `Minimum value is ${field.minValue}.` } : undefined,
    max: field.maxValue !== undefined ? { value: field.maxValue, message: `Maximum value is ${field.maxValue}.` } : undefined,
    pattern: field.validationRegex ? { value: new RegExp(field.validationRegex), message: field.validationMessage ?? 'Invalid format.' } : undefined,
  }
}
