import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { marked } from 'marked'
import AppShell from '../layout/AppShell'
import type { Report } from '../../types'
import { MEETING_TYPE_LABELS } from '../../types'
import * as api from '../../api/client'

export default function ReportDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [report, setReport] = useState<Report | null>(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [draftBody, setDraftBody] = useState('')
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [showTranscript, setShowTranscript] = useState(false)

  useEffect(() => {
    if (!id) return
    api.getReport(id).then(r => { setReport(r); setDraftBody(r.markdown_body || '') }).finally(() => setLoading(false))
  }, [id])

  const handleSave = async () => {
    if (!report) return
    setSaving(true)
    const updated = await api.updateReport(report.id, { markdown_body: draftBody })
    setReport(updated)
    setEditing(false)
    setSaving(false)
  }

  const handleDelete = async () => {
    if (!report) return
    if (!window.confirm('이 보고서를 삭제하시겠습니까?')) return
    setDeleting(true)
    await api.deleteReport(report.id)
    navigate('/reports')
  }

  const handleDownload = () => {
    if (!report) return
    const content = report.markdown_body || '(내용 없음)'
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${report.title}_${report.date}.md`
    a.click()
    URL.revokeObjectURL(url)
  }

  const renderMarkdown = (md: string) => {
    marked.setOptions({ breaks: true })
    return { __html: marked.parse(md) as string }
  }

  if (loading) return (
    <AppShell title="불러오는 중..." showBack>
      <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}>
        <div className="spinner" />
      </div>
    </AppShell>
  )

  if (!report) return (
    <AppShell title="오류" showBack>
      <div style={{ padding: 24, textAlign: 'center', color: 'var(--danger)' }}>보고서를 찾을 수 없습니다.</div>
    </AppShell>
  )

  return (
    <AppShell
      title={report.title}
      showBack
      actions={
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-secondary btn-sm" onClick={handleDownload} title="다운로드">
            ⬇️
          </button>
          <button className="btn btn-secondary btn-sm" style={{ color: 'var(--danger)' }} onClick={handleDelete} disabled={deleting}>
            🗑️
          </button>
        </div>
      }
    >
      <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* Meta info */}
        <div className="card">
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <InfoChip icon="📅" value={report.date} />
              <InfoChip icon="🏷️" value={MEETING_TYPE_LABELS[report.meeting_type]} />
              {report.duration_seconds && (
                <InfoChip icon="⏱️" value={formatDuration(report.duration_seconds)} />
              )}
            </div>
            {report.participants.length > 0 && (
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {report.participants.map(p => (
                  <span key={p} className="tag">{p}</span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Report body */}
        <div className="card">
          <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--gray-200)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 700, fontSize: 15 }}>회의록</span>
            {!editing ? (
              <button className="btn btn-outline btn-sm" onClick={() => setEditing(true)}>✏️ 편집</button>
            ) : (
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-secondary btn-sm" onClick={() => { setEditing(false); setDraftBody(report.markdown_body || '') }}>취소</button>
                <button className="btn btn-primary btn-sm" onClick={handleSave} disabled={saving}>
                  {saving ? '저장 중...' : '저장'}
                </button>
              </div>
            )}
          </div>
          <div className="card-body">
            {editing ? (
              <textarea
                className="report-textarea"
                value={draftBody}
                onChange={e => setDraftBody(e.target.value)}
                spellCheck={false}
              />
            ) : report.markdown_body ? (
              <div className="markdown" dangerouslySetInnerHTML={renderMarkdown(report.markdown_body)} />
            ) : (
              <div style={{ textAlign: 'center', color: 'var(--gray-400)', padding: 24, fontSize: 14 }}>
                회의록이 생성되지 않았습니다.
              </div>
            )}
          </div>
        </div>

        {/* Download button */}
        <button className="btn btn-primary btn-lg" onClick={handleDownload}>
          ⬇️ Markdown 파일로 저장
        </button>

        {/* Transcript toggle */}
        {report.transcript && (
          <div className="card">
            <button
              style={{ width: '100%', padding: '14px 16px', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', fontWeight: 600, fontSize: 14, color: 'var(--gray-600)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
              onClick={() => setShowTranscript(!showTranscript)}
            >
              <span>🎙️ 원본 텍스트 변환본</span>
              <span>{showTranscript ? '▲' : '▼'}</span>
            </button>
            {showTranscript && (
              <div style={{ padding: '0 16px 16px', borderTop: '1px solid var(--gray-100)' }}>
                <p style={{ fontSize: 13, lineHeight: 1.7, color: 'var(--gray-600)', marginTop: 12, whiteSpace: 'pre-wrap' }}>
                  {report.transcript}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </AppShell>
  )
}

function InfoChip({ icon, value }: { icon: string; value: string }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, background: 'var(--gray-100)', borderRadius: 20, padding: '4px 10px', fontSize: 13, color: 'var(--gray-600)' }}>
      {icon} {value}
    </span>
  )
}

function formatDuration(s: number) {
  const m = Math.floor(s / 60)
  const sec = Math.floor(s % 60)
  return sec ? `${m}분 ${sec}초` : `${m}분`
}
