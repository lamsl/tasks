import { useState } from 'react'
import { format } from 'date-fns'
import { Link } from 'react-router-dom'
import { useFormTemplates, usePublishFormTemplate } from '../../hooks/useFormTemplates'
import { LoadingSpinner } from '../../components/UI/LoadingSpinner'
import { EmptyState } from '../../components/UI/EmptyState'
import { Pagination } from '../../components/UI/Pagination'

export function FormTemplatesPage() {
  const [page, setPage] = useState(1)
  const { data, isLoading } = useFormTemplates({ page, pageSize: 15, activeOnly: false })
  const publish = usePublishFormTemplate()

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Form Templates</h1>
        <Link to="/form-templates/new" className="btn-primary">+ New template</Link>
      </div>

      <div className="card">
        {isLoading ? (
          <LoadingSpinner className="py-12" />
        ) : data?.items.length === 0 ? (
          <EmptyState
            title="No form templates"
            description="Create your first template to start capturing data."
            action={<Link to="/form-templates/new" className="btn-primary">+ New template</Link>}
          />
        ) : (
          <>
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <th className="pb-3 px-6">Name</th>
                  <th className="pb-3 pr-4">Version</th>
                  <th className="pb-3 pr-4">Status</th>
                  <th className="pb-3 pr-4">Created by</th>
                  <th className="pb-3 pr-4">Last modified</th>
                  <th className="pb-3 pr-6"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data?.items.map(t => (
                  <tr key={t.id} className="hover:bg-gray-50">
                    <td className="py-3 px-6 font-medium text-gray-900">{t.name}</td>
                    <td className="py-3 pr-4 text-gray-500">v{t.version}</td>
                    <td className="py-3 pr-4">
                      {t.isPublished
                        ? <span className="badge bg-green-100 text-green-700">Published</span>
                        : <span className="badge bg-gray-100 text-gray-600">Draft</span>}
                      {!t.isActive && <span className="badge bg-red-100 text-red-600 ml-1">Inactive</span>}
                    </td>
                    <td className="py-3 pr-4 text-gray-500">{t.createdByName}</td>
                    <td className="py-3 pr-4 text-gray-500">
                      {t.lastModifiedAt ? format(new Date(t.lastModifiedAt), 'dd MMM yyyy') : '—'}
                    </td>
                    <td className="py-3 pr-6 flex gap-2 justify-end">
                      <Link to={`/form-templates/${t.id}/edit`} className="btn-secondary py-1 px-3 text-xs">
                        Edit
                      </Link>
                      {!t.isPublished && (
                        <button
                          onClick={() => publish.mutate(t.id)}
                          className="btn-primary py-1 px-3 text-xs"
                          disabled={publish.isPending}
                        >
                          Publish
                        </button>
                      )}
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
