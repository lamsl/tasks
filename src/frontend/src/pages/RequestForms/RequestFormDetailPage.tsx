import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { format } from 'date-fns'
import { useRequestForm, useForwardRequestForm, useCompleteRequestForm } from '../../hooks/useRequestForms'
import { FormRenderer } from '../../components/FormRenderer/FormRenderer'
import { LoadingSpinner } from '../../components/UI/LoadingSpinner'
import { Modal } from '../../components/UI/Modal'
import { formStatusBadgeClass, taskStatusBadgeClass } from '../../utils/status'

export function RequestFormDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { data: form, isLoading } = useRequestForm(id!)
  const forwardMutation = useForwardRequestForm()
  const completeMutation = useCompleteRequestForm()

  const [showForward, setShowForward] = useState(false)
  const [forwardBuId, setForwardBuId] = useState('')
  const [forwardNote, setForwardNote] = useState('')
  const [showComplete, setShowComplete] = useState(false)
  const [completeNote, setCompleteNote] = useState('')
  const [isReject, setIsReject] = useState(false)

  if (isLoading) return <LoadingSpinner className="py-20" />
  if (!form) return null

  const canAct = !['Completed', 'Rejected'].includes(form.status)

  const handleForward = async () => {
    if (!forwardBuId) return
    await forwardMutation.mutateAsync({ id: form.id, dto: { toBusinessUnitId: forwardBuId, note: forwardNote } })
    setShowForward(false)
    setForwardBuId('')
    setForwardNote('')
  }

  const handleComplete = async () => {
    await completeMutation.mutateAsync({ id: form.id, note: completeNote, reject: isReject })
    setShowComplete(false)
  }

  return (
    <div className="max-w-5xl space-y-6">
      {/* Header */}
      <div className="flex items-start gap-4">
        <button onClick={() => navigate('/request-forms')} className="mt-1 text-gray-400 hover:text-gray-600">←</button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-gray-900">{form.title}</h1>
            <span className={formStatusBadgeClass(form.status)}>{form.statusLabel}</span>
          </div>
          <p className="text-sm text-gray-500 mt-1">
            {form.formTemplateName} v{form.formTemplateVersion} · Created by {form.createdByName}
            {' · '}{format(new Date(form.createdAt), 'dd MMM yyyy HH:mm')}
          </p>
        </div>

        {canAct && (
          <div className="flex gap-2 flex-shrink-0">
            <button onClick={() => setShowForward(true)} className="btn-secondary">
              Forward
            </button>
            <button onClick={() => { setIsReject(false); setShowComplete(true) }} className="btn-primary">
              Complete
            </button>
            <button onClick={() => { setIsReject(true); setShowComplete(true) }} className="btn-danger">
              Reject
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Form data */}
        <div className="col-span-2 space-y-6">
          <div className="card p-6">
            <h2 className="font-semibold text-gray-800 mb-4">Form data</h2>
            <FormRenderer
              schemaJson={form.schemaJson}
              dataJson={form.dataJson}
              readOnly
            />
          </div>

          {/* Routing timeline */}
          <div className="card p-6">
            <h2 className="font-semibold text-gray-800 mb-4">Routing history</h2>
            {form.routingEntries.length === 0 ? (
              <p className="text-sm text-gray-400">No routing hops yet.</p>
            ) : (
              <ol className="relative border-l border-gray-200 space-y-4 ml-3">
                {form.routingEntries.map(r => (
                  <li key={r.id} className="ml-4">
                    <div className="absolute -left-1.5 mt-1.5 h-3 w-3 rounded-full border-2 border-white bg-brand-500" />
                    <p className="text-sm font-medium text-gray-900">
                      {r.fromBusinessUnitName} → {r.toBusinessUnitName}
                    </p>
                    <p className="text-xs text-gray-500">
                      by {r.forwardedByUserName} · {format(new Date(r.forwardedAt), 'dd MMM yyyy HH:mm')}
                    </p>
                    {r.note && <p className="text-xs text-gray-600 mt-0.5 italic">"{r.note}"</p>}
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <div className="card p-5">
            <h3 className="font-semibold text-gray-800 mb-3">Current location</h3>
            <p className="text-sm font-medium text-gray-900">{form.currentBusinessUnitName}</p>
          </div>

          <div className="card p-5">
            <h3 className="font-semibold text-gray-800 mb-3">Tasks ({form.tasks.length})</h3>
            <div className="space-y-2">
              {form.tasks.map(t => (
                <div key={t.id} className="text-sm">
                  <div className="flex items-center gap-2">
                    <span className={taskStatusBadgeClass(t.status)}>{t.statusLabel}</span>
                    <span className="text-gray-700 truncate">{t.businessUnitName}</span>
                  </div>
                  {t.assignedToUserName && (
                    <p className="text-xs text-gray-400 mt-0.5">→ {t.assignedToUserName}</p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {form.completionNote && (
            <div className="card p-5">
              <h3 className="font-semibold text-gray-800 mb-2">Completion note</h3>
              <p className="text-sm text-gray-600">{form.completionNote}</p>
            </div>
          )}
        </div>
      </div>

      {/* Forward modal */}
      <Modal title="Forward to business unit" open={showForward} onClose={() => setShowForward(false)}>
        <div className="space-y-4">
          <div>
            <label className="form-label">Target Business Unit ID *</label>
            <input
              className="form-input"
              value={forwardBuId}
              onChange={e => setForwardBuId(e.target.value)}
              placeholder="Enter BU ID (GUID)"
            />
            <p className="text-xs text-gray-400 mt-1">
              In production, replace this with a searchable BU picker component.
            </p>
          </div>
          <div>
            <label className="form-label">Note (optional)</label>
            <textarea
              className="form-input"
              value={forwardNote}
              onChange={e => setForwardNote(e.target.value)}
              rows={3}
            />
          </div>
          <div className="flex gap-3">
            <button
              onClick={handleForward}
              className="btn-primary"
              disabled={!forwardBuId || forwardMutation.isPending}
            >
              {forwardMutation.isPending ? 'Forwarding…' : 'Forward'}
            </button>
            <button onClick={() => setShowForward(false)} className="btn-secondary">Cancel</button>
          </div>
        </div>
      </Modal>

      {/* Complete / reject modal */}
      <Modal
        title={isReject ? 'Reject request form' : 'Complete request form'}
        open={showComplete}
        onClose={() => setShowComplete(false)}
      >
        <div className="space-y-4">
          <div>
            <label className="form-label">Note (optional)</label>
            <textarea
              className="form-input"
              value={completeNote}
              onChange={e => setCompleteNote(e.target.value)}
              rows={3}
            />
          </div>
          <div className="flex gap-3">
            <button
              onClick={handleComplete}
              className={isReject ? 'btn-danger' : 'btn-primary'}
              disabled={completeMutation.isPending}
            >
              {completeMutation.isPending ? 'Saving…' : isReject ? 'Reject' : 'Complete'}
            </button>
            <button onClick={() => setShowComplete(false)} className="btn-secondary">Cancel</button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
