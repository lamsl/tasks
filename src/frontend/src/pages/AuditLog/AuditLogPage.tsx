import { useState } from 'react'
import { format } from 'date-fns'
import { useQuery } from '@tanstack/react-query'
import { auditApi } from '../../services/audit'
import { LoadingSpinner } from '../../components/UI/LoadingSpinner'
import { Pagination } from '../../components/UI/Pagination'

export function AuditLogPage() {
  const [page, setPage] = useState(1)
  const [entityType, setEntityType] = useState('')
  const [entityId, setEntityId] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['audit', page, entityType, entityId, from, to],
    queryFn: () => auditApi.list({
      page,
      pageSize: 50,
      entityType: entityType || undefined,
      entityId: entityId || undefined,
      from: from || undefined,
      to: to || undefined,
    }),
  })

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Audit Log</h1>

      <div className="card p-4 flex flex-wrap gap-3">
        <input className="form-input w-40" placeholder="Entity type" value={entityType} onChange={e => { setEntityType(e.target.value); setPage(1) }} />
        <input className="form-input w-64" placeholder="Entity ID (GUID)" value={entityId} onChange={e => { setEntityId(e.target.value); setPage(1) }} />
        <div className="flex items-center gap-2 text-sm text-gray-500">
          From <input type="date" className="form-input" value={from} onChange={e => { setFrom(e.target.value); setPage(1) }} />
          To   <input type="date" className="form-input" value={to}   onChange={e => { setTo(e.target.value); setPage(1) }}   />
        </div>
      </div>

      <div className="card overflow-hidden">
        {isLoading ? (
          <LoadingSpinner className="py-12" />
        ) : (
          <>
            <table className="min-w-full text-xs">
              <thead>
                <tr className="border-b border-gray-200 text-left font-medium text-gray-500 uppercase tracking-wider bg-gray-50">
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 pr-4">User</th>
                  <th className="py-3 pr-4">Action</th>
                  <th className="py-3 pr-4">Entity</th>
                  <th className="py-3 pr-4">Entity ID</th>
                  <th className="py-3 pr-4">IP</th>
                  <th className="py-3 pr-4">OK</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-mono">
                {data?.items.map(log => (
                  <tr key={log.id} className={`hover:bg-gray-50 ${log.success ? '' : 'bg-red-50'}`}>
                    <td className="py-2 px-4 whitespace-nowrap text-gray-500">
                      {format(new Date(log.timestamp), 'yyyy-MM-dd HH:mm:ss')}
                    </td>
                    <td className="py-2 pr-4 text-gray-700">{log.userName}</td>
                    <td className="py-2 pr-4 text-gray-900 font-medium">{log.action}</td>
                    <td className="py-2 pr-4 text-gray-600">{log.entityType}</td>
                    <td className="py-2 pr-4 text-gray-400 max-w-[120px] truncate">{log.entityId}</td>
                    <td className="py-2 pr-4 text-gray-400">{log.ipAddress ?? '—'}</td>
                    <td className="py-2 pr-4">
                      {log.success
                        ? <span className="text-green-600">✓</span>
                        : <span className="text-red-600" title={log.errorMessage ?? ''}>✗</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="px-4 pb-3">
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
