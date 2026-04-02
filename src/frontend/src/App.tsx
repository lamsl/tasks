import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from './components/Layout/AppLayout'
import { DashboardPage } from './pages/Dashboard/DashboardPage'
import { MyTasksPage } from './pages/Tasks/MyTasksPage'
import { BuTasksPage } from './pages/Tasks/BuTasksPage'
import { AllTasksPage } from './pages/Tasks/AllTasksPage'
import { RequestFormsPage } from './pages/RequestForms/RequestFormsPage'
import { RequestFormDetailPage } from './pages/RequestForms/RequestFormDetailPage'
import { NewRequestFormPage } from './pages/RequestForms/NewRequestFormPage'
import { FormTemplatesPage } from './pages/FormTemplates/FormTemplatesPage'
import { FormTemplateEditPage } from './pages/FormTemplates/FormTemplateEditPage'
import { AuditLogPage } from './pages/AuditLog/AuditLogPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />

          <Route path="tasks">
            <Route path="my"  element={<MyTasksPage />} />
            <Route path="bu"  element={<BuTasksPage />} />
            <Route path="all" element={<AllTasksPage />} />
          </Route>

          <Route path="request-forms">
            <Route index     element={<RequestFormsPage />} />
            <Route path="new" element={<NewRequestFormPage />} />
            <Route path=":id" element={<RequestFormDetailPage />} />
          </Route>

          <Route path="form-templates">
            <Route index         element={<FormTemplatesPage />} />
            <Route path="new"    element={<FormTemplateEditPage />} />
            <Route path=":id/edit" element={<FormTemplateEditPage />} />
          </Route>

          <Route path="audit" element={<AuditLogPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
