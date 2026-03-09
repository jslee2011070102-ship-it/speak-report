import type { Report, CreateReportMetadata, UpdateReportRequest } from '../types'

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(path, options)
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.detail || `요청 실패 (${res.status})`)
  }
  return res.json()
}

export async function uploadAndTranscribe(
  file: File,
  metadata: CreateReportMetadata,
): Promise<Report> {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('metadata', JSON.stringify(metadata))
  return request<Report>('/api/upload', { method: 'POST', body: formData })
}

export async function generateReport(reportId: string): Promise<Report> {
  return request<Report>(`/api/generate/${reportId}`, { method: 'POST' })
}

export async function getReports(): Promise<Report[]> {
  return request<Report[]>('/api/reports')
}

export async function getReport(reportId: string): Promise<Report> {
  return request<Report>(`/api/reports/${reportId}`)
}

export async function updateReport(reportId: string, data: UpdateReportRequest): Promise<Report> {
  return request<Report>(`/api/reports/${reportId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
}

export async function deleteReport(reportId: string): Promise<void> {
  await request(`/api/reports/${reportId}`, { method: 'DELETE' })
}
