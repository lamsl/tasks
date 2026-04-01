// ── Enums ────────────────────────────────────────────────────────────────────
export type FormStatus = 'Draft' | 'Submitted' | 'InProgress' | 'Forwarded' | 'Completed' | 'Rejected'
export type TaskStatus = 'Pending' | 'InProgress' | 'Forwarded' | 'Completed' | 'Rejected'
export type FieldType =
  | 'Text' | 'TextArea' | 'Number' | 'Decimal' | 'Date' | 'DateTime'
  | 'Boolean' | 'Dropdown' | 'MultiSelect' | 'FileUpload'
  | 'Email' | 'Phone' | 'Url'

// ── Form Schema ───────────────────────────────────────────────────────────────
export interface SelectOption {
  value: string
  label: string
}

export interface FieldDefinition {
  key: string
  label: string
  type: FieldType
  required: boolean
  order: number
  placeholder?: string
  helpText?: string
  minLength?: number
  maxLength?: number
  minValue?: number
  maxValue?: number
  options?: SelectOption[]
  readOnly?: boolean
  defaultValue?: string
  validationRegex?: string
  validationMessage?: string
  showWhen?: string
}

// ── Form Templates ────────────────────────────────────────────────────────────
export interface FormTemplate {
  id: string
  name: string
  description?: string
  version: number
  isActive: boolean
  isPublished: boolean
  schemaJson: string
  defaultRoutingJson?: string
  createdAt: string
  createdByName: string
  lastModifiedAt?: string
}

// ── Request Forms ─────────────────────────────────────────────────────────────
export interface RequestFormSummary {
  id: string
  title: string
  description?: string
  status: FormStatus
  statusLabel: string
  formTemplateName: string
  currentBusinessUnitName: string
  currentBusinessUnitId: string
  createdAt: string
  createdByName: string
  lastModifiedAt?: string
}

export interface RoutingEntry {
  id: string
  fromBusinessUnitName: string
  toBusinessUnitName: string
  forwardedByUserName: string
  forwardedAt: string
  note?: string
}

export interface TaskSummary {
  id: string
  title: string
  status: TaskStatus
  statusLabel: string
  assignedToUserName?: string
  businessUnitName: string
  createdAt: string
  completedAt?: string
}

export interface RequestFormDetail {
  id: string
  title: string
  description?: string
  status: FormStatus
  statusLabel: string
  formTemplateId: string
  formTemplateName: string
  formTemplateVersion: number
  schemaJson: string
  dataJson: string
  currentBusinessUnitId: string
  currentBusinessUnitName: string
  routingHistoryJson: string
  completionNote?: string
  completedAt?: string
  createdAt: string
  createdBy: string
  createdByName: string
  lastModifiedAt?: string
  routingEntries: RoutingEntry[]
  tasks: TaskSummary[]
}

// ── Tasks ─────────────────────────────────────────────────────────────────────
export interface TaskListItem {
  id: string
  title: string
  status: TaskStatus
  statusLabel: string
  assignedToUserName?: string
  assignedToBusinessUnitId: string
  businessUnitName: string
  requestFormId: string
  requestFormTitle: string
  formStatus: string
  createdAt: string
  dueDate?: string
  completedAt?: string
  createdByName: string
}

export interface TaskStats {
  totalPending: number
  totalInProgress: number
  totalForwarded: number
  totalCompleted: number
  totalRejected: number
  byBusinessUnit: BuTaskStat[]
}

export interface BuTaskStat {
  businessUnitId: string
  businessUnitName: string
  pending: number
  inProgress: number
  completed: number
}

// ── Audit ─────────────────────────────────────────────────────────────────────
export interface AuditLog {
  id: string
  timestamp: string
  userId: string
  userName: string
  userEmail: string
  action: string
  entityType: string
  entityId: string
  oldValuesJson?: string
  newValuesJson?: string
  ipAddress?: string
  success: boolean
  errorMessage?: string
  metaJson?: string
  correlationId?: string
}

// ── Pagination ────────────────────────────────────────────────────────────────
export interface PaginatedList<T> {
  items: T[]
  pageNumber: number
  totalPages: number
  totalCount: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}

// ── Business Units ────────────────────────────────────────────────────────────
export interface BusinessUnit {
  id: string
  code: string
  name: string
  description?: string
  isActive: boolean
}
