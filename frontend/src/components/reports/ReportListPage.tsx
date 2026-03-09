import { useNavigate } from 'react-router-dom'
import AppShell from '../layout/AppShell'
import { useReports } from '../../hooks/useReports'
import type { Report } from '../../types'
import { MEETING_TYPE_LABELS } from '../../types'

function formatDate(dateStr: string) {
  const d = new Date(dateStr)
  return d.toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' })
}

function StatusBadge({ status }: { status: Report['status'] }) {
  const map: Record<Report['status'], { label: string; cls: string }> = {
    pending: { label: '대기', cls: 'badge-gray' },
    transcribing: { label: '인식 중', cls: 'badge-blue' },
    transcribed: { label: '인식 완료', cls: 'badge-blue' },
    generating: { label: '작성 중', cls: 'badge-blue' },
    done: { label: '완료', cls: 'badge-green' },
    error: { label: '오류', cls: 'badge-red' },
  }
  const { label, cls } = map[status]
  return <span className={`badge ${cls}`}>{label}</span>
}

export default function ReportListPage() {
  const navigate = useNavigate()
  const { reports, loading, error, reload } = useReports()

  return (
    <AppShell title="보고서 목록" actions={
      <button className="btn btn-secondary btn-sm" onClick={reload}>새로고침</button>
    }>
      <div style={{ padding: 16 }}>
        {loading && (
          <div style={{ textAlign: 'center', padding: 40 }}>
            <div className="spinner" style={{ margin: '0 auto' }} />
          </div>
        )}

        {error && (
          <div style={{ background: '#fee2e2', color: 'var(--danger)', padding: 14, borderRadius: 'var(--radius-sm)', fontSize: 14 }}>
            {error}
          </div>
        )}

        {!loading && reports.length === 0 && (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--gray-500)' }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>📋</div>
            <div style={{ fontWeight: 600, marginBottom: 6 }}>보고서가 없습니다</div>
            <div style={{ fontSize: 13 }}>새 회의 탭에서 첫 번째 회의록을 만들어 보세요</div>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {reports.map(r => (
            <div
              key={r.id}
              className="card"
              onClick={() => navigate(`/reports/${r.id}`)}
              style={{ cursor: 'pointer', transition: 'transform .1s' }}
              onTouchStart={e => (e.currentTarget.style.transform = 'scale(.98)')}
              onTouchEnd={e => (e.currentTarget.style.transform = '')}
            >
              <div className="card-body">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                  <h2 style={{ fontSize: 16, fontWeight: 700, color: 'var(--gray-900)', flex: 1, marginRight: 8 }}>
                    {r.title}
                  </h2>
                  <StatusBadge status={r.status} />
                </div>

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 13, color: 'var(--gray-500)' }}>
                    📅 {formatDate(r.date)}
                  </span>
                  <span style={{ fontSize: 13, color: 'var(--gray-500)' }}>
                    🏷️ {MEETING_TYPE_LABELS[r.meeting_type]}
                  </span>
                  {r.participants.length > 0 && (
                    <span style={{ fontSize: 13, color: 'var(--gray-500)' }}>
                      👥 {r.participants.join(', ')}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  )
}
