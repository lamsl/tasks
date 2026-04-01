import { useState } from 'react'
import { format } from 'date-fns'
import { Link } from 'react-router-dom'
import { useRequestForms } from '../../hooks/useRequestForms'
import { LoadingSpinner } from '../../components/UI/LoadingSpinner'
import { EmptyState } from '../../components/UI/EmptyState'
import { Pagination } from '../../components/UI/Pagination'
import { formStatusBadgeClass } from '../../utils/status'
import type { FormStatus } from '../../types'

export function RequestFormsPage() {
  const [page, setPage] = useState(1)
  const [status, setStatus] = useState<FormStatus | undefined>()
  const [search, setSearch] = useState('')

  const { data, isLoading } = useRequestForms({ page, pageSize: 20, status, search: search || undefined })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Request Forms</h1>
        <Link to="/request-forms/new" className="btn-primary">+ New request</Link>
      </div>

      <div className="flex gap-3">
        <input
          className="form-input w-64"
          placeholder="Search…"
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(1) }}
        />
        <select
          className="form-input w-44"
          value={status ?? ''}
          onChange={e => { setStatus((e.target.value || undefined) as FormStatus | undefined); setPage(1) }}
        >
          <option value="">All statuses</option>
          {(['Draft', 'Submitted', 'InProgress', 'Forwarded', 'Completed', 'Rejected'] as FormStatus[]).map(s => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <div className="card">
        {isLoading ? (
          <LoadingSpinner className="py-12" />
        ) : data?.items.length === 0 ? (
          <EmptyState
            title="No request forms"
            action={<Link to="/request-forms/new" className="btn-primary">+ New request</Link>}
          />
        ) : (
          <>
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <th className="pb-3 px-6">Title</th>
                  <th className="pb-3 pr-4">Template</th>
                  <th className="pb-3 pr-4">Status</th>
                  <th className="pb-3 pr-4">Current BU</th>
                  <th className="pb-3 pr-4">Created by</th>
                  <th className="pb-3 pr-6">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data?.items.map(f => (
                  <tr key={f.id} className="hover:bg-gray-50">
                    <td className="py-3 px-6">
                      <Link to={`/request-forms/${f.id}`} className="font-medium text-brand-600 hover:underline">
                        {f.title}
                      </Link>
                    </td>
                    <td className="py-3 pr-4 text-gray-500">{f.formTemplateName}</td>
                    <td className="py-3 pr-4">
                      <span className={formStatusBadgeClass(f.status)}>{f.statusLabel}</span>
                    </td>
                    <td className="py-3 pr-4 text-gray-600">{f.currentBusinessUnitName}</td>
                    <td className="py-3 pr-4 text-gray-500">{f.createdByName}</td>
                    <td className="py-3 pr-6 text-gray-500">
                      {format(new Date(f.createdAt), 'dd MMM yyyy')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="px-6 pb-4">
              {data && (
                <Pagination
                  page={data.pageNumber}
                  totalPages={data.totalPages}
                  totalCount={data.totalCount}
                  onPageChange={setPage}
                />
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
