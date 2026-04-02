import { useState } from 'react'
import type { FieldDefinition } from '../../types'
import { FieldEditor } from './FieldEditor'
import { Modal } from '../UI/Modal'

interface Props {
  schemaJson: string
  onChange: (schemaJson: string) => void
}

function parseSchema(json: string): FieldDefinition[] {
  try { return JSON.parse(json) } catch { return [] }
}

export function FormBuilder({ schemaJson, onChange }: Props) {
  const fields = parseSchema(schemaJson)
  const [editingField, setEditingField] = useState<FieldDefinition | null>(null)
  const [isNew, setIsNew] = useState(false)

  const commit = (updated: FieldDefinition[]) =>
    onChange(JSON.stringify(updated.sort((a, b) => a.order - b.order)))

  const handleSave = (field: FieldDefinition) => {
    const existing = fields.findIndex(f => f.key === field.key)
    const next = isNew
      ? [...fields, field]
      : fields.map((f, i) => (i === existing ? field : f))
    commit(next)
    setEditingField(null)
  }

  const handleDelete = (key: string) => {
    if (!confirm(`Remove field "${key}"?`)) return
    commit(fields.filter(f => f.key !== key))
  }

  const addField = () => {
    setIsNew(true)
    setEditingField({ key: '', label: '', type: 'Text', required: false, order: fields.length + 1 })
  }

  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center">
        <span className="text-sm font-medium text-gray-700">{fields.length} field(s)</span>
        <button onClick={addField} className="btn-primary text-sm">+ Add field</button>
      </div>

      {fields.length === 0 && (
        <p className="text-sm text-gray-400 text-center py-8 border-2 border-dashed border-gray-200 rounded-lg">
          No fields yet. Add the first field.
        </p>
      )}

      <div className="space-y-2">
        {fields
          .sort((a, b) => a.order - b.order)
          .map((field) => (
            <div
              key={field.key}
              className="flex items-center gap-3 p-3 bg-gray-50 border border-gray-200 rounded-lg"
            >
              <span className="text-xs font-mono text-gray-400 w-6">{field.order}</span>
              <div className="flex-1 min-w-0">
                <span className="font-medium text-sm text-gray-900">{field.label}</span>
                <span className="ml-2 text-xs text-gray-400">{field.key}</span>
              </div>
              <span className="text-xs px-2 py-0.5 bg-white border border-gray-200 rounded">{field.type}</span>
              {field.required && <span className="text-xs text-red-500">required</span>}
              <div className="flex gap-1 ml-2">
                <button
                  onClick={() => { setIsNew(false); setEditingField(field) }}
                  className="btn-secondary py-1 px-2 text-xs"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(field.key)}
                  className="btn-danger py-1 px-2 text-xs"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
      </div>

      <Modal
        title={isNew ? 'Add field' : 'Edit field'}
        open={!!editingField}
        onClose={() => setEditingField(null)}
        size="lg"
      >
        {editingField && (
          <FieldEditor
            field={editingField}
            onSave={handleSave}
            onCancel={() => setEditingField(null)}
          />
        )}
      </Modal>
    </div>
  )
}
